const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./database');
const logic = require('./logic');

function validateVehicleData(data, isUpdate = false) {
  const {
    truckNumber,
    capacity,
    type,
    insuranceExpiryDate,
    permitExpiryDate,
    availabilityStatus,
    maintenanceStatus
  } = data;

  if (!isUpdate) {
    if (truckNumber === undefined || truckNumber === null || typeof truckNumber !== 'string' || !truckNumber.trim()) {
      return { status: 400, error: 'Truck number is required' };
    }
  } else {
    if (truckNumber !== undefined && (typeof truckNumber !== 'string' || !truckNumber.trim())) {
      return { status: 400, error: 'Truck number cannot be empty' };
    }
  }

  if (capacity !== undefined && capacity !== null && capacity !== '') {
    const numCapacity = Number(capacity);
    if (isNaN(numCapacity) || !isFinite(numCapacity) || numCapacity <= 0) {
      return { status: 400, error: 'Capacity must be a positive number' };
    }
  }

  if (type !== undefined && type !== null) {
    const validTypes = ['Semi', 'Flatbed', 'Box Truck', 'Tanker', 'Reefer'];
    if (!validTypes.includes(type)) {
      return { status: 400, error: 'Invalid vehicle type' };
    }
  }

  if (insuranceExpiryDate !== undefined && insuranceExpiryDate !== null && insuranceExpiryDate !== '') {
    if (isNaN(new Date(insuranceExpiryDate).getTime())) {
      return { status: 400, error: 'Invalid insuranceExpiryDate format, expected YYYY-MM-DD' };
    }
  }

  if (permitExpiryDate !== undefined && permitExpiryDate !== null && permitExpiryDate !== '') {
    if (isNaN(new Date(permitExpiryDate).getTime())) {
      return { status: 400, error: 'Invalid permitExpiryDate format, expected YYYY-MM-DD' };
    }
  }

  if (availabilityStatus !== undefined && availabilityStatus !== null) {
    const validAvailability = ['available', 'on_trip', 'maintenance'];
    if (!validAvailability.includes(availabilityStatus)) {
      return { status: 400, error: 'Invalid availabilityStatus value' };
    }
  }

  if (maintenanceStatus !== undefined && maintenanceStatus !== null) {
    const validMaintenance = ['good', 'needs_service', 'in_service', 'under_repair'];
    if (!validMaintenance.includes(maintenanceStatus)) {
      return { status: 400, error: 'Invalid maintenanceStatus value' };
    }
  }

  return null;
}

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Database and Start Server
db.sync()
.then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
})
.catch((err) => {
  console.error('Failed to connect to MySQL database:', err);
  process.exit(1);
});

// Middleware
app.use(cors());
app.use(express.json());

// Health Check Route
app.get('/api/health', (req, res) => {
  try {
    return res.status(200).json({
      status: 'ok',
      message: 'Server is running',
      timestamp: new Date()
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 1. Create a new vehicle record (POST /api/vehicles)
app.post('/api/vehicles', async (req, res) => {
  try {
    const validationError = validateVehicleData(req.body, false);
    if (validationError) {
      return res.status(validationError.status).json({ error: validationError.error });
    }

    const {
      truckNumber,
      capacity,
      type,
      insuranceExpiryDate,
      permitExpiryDate,
      availabilityStatus,
      maintenanceStatus
    } = req.body;

    const newVehicle = await db.Vehicles.create({
      truckNumber,
      capacity,
      type,
      insuranceExpiryDate,
      permitExpiryDate,
      availabilityStatus,
      maintenanceStatus
    });

    return res.status(201).json(newVehicle);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

// 2. List all vehicles (GET /api/vehicles) with optional query filters
app.get('/api/vehicles', async (req, res) => {
  try {
    const { status, type } = req.query;
    let vehicles = await db.Vehicles.findAll();
    if (status) vehicles = vehicles.filter(v => v.availabilityStatus === status);
    if (type) vehicles = vehicles.filter(v => v.type === type);
    return res.status(200).json(vehicles);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 2b. Get a single vehicle by ID with trip history (GET /api/vehicles/:id)
app.get('/api/vehicles/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const vehicle = await db.Vehicles.findById(id);
    if (!vehicle) {
      return res.status(404).json({ error: `Vehicle with ID ${id} not found` });
    }
    const trips = await db.Trips.findByVehicleId(id);
    return res.status(200).json({ ...vehicle, trips });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 2c. Update vehicle master fields (PUT /api/vehicles/:id)
app.put('/api/vehicles/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { truckNumber, capacity, type, insuranceExpiryDate, permitExpiryDate } = req.body;

    const validationError = validateVehicleData({ truckNumber, capacity, type, insuranceExpiryDate, permitExpiryDate }, true);
    if (validationError) {
      return res.status(validationError.status).json({ error: validationError.error });
    }

    const updatedVehicle = await db.Vehicles.update(id, {
      truckNumber,
      capacity,
      type,
      insuranceExpiryDate,
      permitExpiryDate
    });

    if (!updatedVehicle) {
      return res.status(404).json({ error: `Vehicle with ID ${id} not found` });
    }

    return res.status(200).json(updatedVehicle);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

// 2d. Delete a vehicle by ID (DELETE /api/vehicles/:id)
app.delete('/api/vehicles/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const success = await db.Vehicles.remove(id);
    if (!success) {
      return res.status(404).json({ error: `Vehicle with ID ${id} not found` });
    }
    return res.status(200).json({ message: 'Vehicle deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 3. Update vehicle status (PUT /api/vehicles/:id/status)
app.put('/api/vehicles/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { availabilityStatus, maintenanceStatus } = req.body;

    if (availabilityStatus === undefined && maintenanceStatus === undefined) {
      return res.status(400).json({
        error: 'Either availabilityStatus or maintenanceStatus must be provided for update'
      });
    }

    const validationError = validateVehicleData({ availabilityStatus, maintenanceStatus }, true);
    if (validationError) {
      return res.status(validationError.status).json({ error: validationError.error });
    }

    const updatedVehicle = await db.Vehicles.updateStatus(id, {
      availabilityStatus,
      maintenanceStatus
    });

    if (!updatedVehicle) {
      return res.status(404).json({ error: `Vehicle with ID ${id} not found` });
    }

    return res.status(200).json(updatedVehicle);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

// 3b. Log Maintenance update (PUT /api/vehicles/:id/maintenance)
app.put('/api/vehicles/:id/maintenance', async (req, res) => {
  try {
    const { id } = req.params;
    const { maintenanceStatus, maintenanceNote } = req.body;

    if (!maintenanceStatus) {
      return res.status(400).json({ error: 'maintenanceStatus is required' });
    }

    const updatedVehicle = await db.Vehicles.logMaintenance(id, maintenanceStatus, maintenanceNote);

    if (!updatedVehicle) {
      return res.status(404).json({ error: `Vehicle with ID ${id} not found` });
    }

    return res.status(200).json(updatedVehicle);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 4. Create a new trip (POST /api/trips)
app.post('/api/trips', async (req, res) => {
  try {
    const { vehicleId, driverAssignment, driverName, origin, destination, eta, status } = req.body;
    if (!vehicleId || !origin || !destination) {
      return res.status(400).json({ error: 'vehicleId, origin, and destination are required' });
    }
    const vehicle = await db.Vehicles.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ error: `Vehicle with ID ${vehicleId} not found` });
    }
    if (vehicle.availabilityStatus !== 'available') {
      return res.status(400).json({ error: 'Vehicle is not available for a new trip assignment' });
    }
    const newTrip = await db.Trips.create({
      vehicleId,
      driverName: driverAssignment || driverName,
      driverAssignment: driverAssignment || driverName,
      origin,
      destination,
      eta,
      status: status || 'scheduled'
    });
    await db.Vehicles.updateStatus(vehicleId, { availabilityStatus: 'on_trip' });
    return res.status(201).json(newTrip);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

// 5. List all trips (GET /api/trips)
app.get('/api/trips', async (req, res) => {
  try {
    return res.status(200).json(await db.Trips.findAll());
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 5b. Get all trips for a vehicle (GET /api/vehicles/:id/trips)
app.get('/api/vehicles/:id/trips', async (req, res) => {
  try {
    const { id } = req.params;
    const vehicle = await db.Vehicles.findById(id);
    if (!vehicle) {
      return res.status(404).json({ error: `Vehicle with ID ${id} not found` });
    }
    const trips = await db.Trips.findByVehicleId(id);
    return res.status(200).json(trips);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 6. Get single trip by ID (GET /api/trips/:id)
app.get('/api/trips/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const trip = await db.Trips.findById(id);
    if (!trip) {
      return res.status(404).json({ error: `Trip with ID ${id} not found` });
    }
    return res.status(200).json(trip);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 7. Update trip status (PUT /api/trips/:id/status)
app.put('/api/trips/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, podPhotoUrl, receiverSignature, balancePayment, freightCharges, gstDetails, advancePayment, goodsType, weightTons } = req.body;
    const validStatuses = ['scheduled', 'in_transit', 'completed', 'cancelled'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid trip status value' });
    }
    const trip = await db.Trips.updateStatus(id, status, {
      podPhotoUrl,
      receiverSignature,
      balancePayment,
      freightCharges,
      gstDetails,
      advancePayment,
      goodsType,
      weightTons
    });
    if (!trip) {
      return res.status(404).json({ error: `Trip with ID ${id} not found` });
    }
    if ((status === 'completed' || status === 'cancelled') && trip.vehicleId) {
      await db.Vehicles.updateStatus(trip.vehicleId, { availabilityStatus: 'available' });
    }
    return res.status(200).json(trip);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 8. Create a new driver record (POST /api/drivers)
app.post('/api/drivers', async (req, res) => {
  try {
    const { name, driverName, licenseNumber, phone } = req.body;
    const finalName = name || driverName;

    if (!finalName || !licenseNumber) {
      return res.status(400).json({ error: 'Driver name and licenseNumber are required' });
    }

    const newDriver = await db.Drivers.create({
      name: finalName,
      licenseNumber,
      phone
    });

    return res.status(201).json(newDriver);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

// 9. List all drivers (GET /api/drivers)
app.get('/api/drivers', async (req, res) => {
  try {
    const drivers = await db.Drivers.findAll();
    return res.status(200).json(drivers);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 10. Assign a driver to a vehicle (PUT /api/drivers/:id/assign)
app.put('/api/drivers/:id/assign', async (req, res) => {
  try {
    const { id } = req.params;
    const { vehicleId } = req.body;

    if (!vehicleId) {
      return res.status(400).json({ error: 'vehicleId is required in the body' });
    }

    const driver = await db.Drivers.findById(id);
    if (!driver) {
      return res.status(404).json({ error: `Driver with ID ${id} not found` });
    }

    const vehicle = await db.Vehicles.findById(vehicleId);
    if (!vehicle) {
      return res.status(400).json({ error: `Vehicle with ID ${vehicleId} not found` });
    }

    const updatedDriver = await db.Drivers.updateAssignment(id, {
      status: 'on_trip',
      assignedVehicleId: vehicleId
    });

    return res.status(200).json(updatedDriver);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 11. Release a driver from assignment (PUT /api/drivers/:id/release)
app.put('/api/drivers/:id/release', async (req, res) => {
  try {
    const { id } = req.params;

    const driver = await db.Drivers.findById(id);
    if (!driver) {
      return res.status(404).json({ error: `Driver with ID ${id} not found` });
    }

    const updatedDriver = await db.Drivers.updateAssignment(id, {
      status: 'available',
      assignedVehicleId: null
    });

    return res.status(200).json(updatedDriver);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 11b. Update driver status and assignment (PUT /api/drivers/:id/status)
app.put('/api/drivers/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, assignedVehicleId } = req.body;

    const driver = await db.Drivers.findById(id);
    if (!driver) {
      return res.status(404).json({ error: `Driver with ID ${id} not found` });
    }

    const updatedDriver = await db.Drivers.updateAssignment(id, {
      status,
      assignedVehicleId: assignedVehicleId !== undefined ? (assignedVehicleId ? Number(assignedVehicleId) : null) : undefined
    });

    return res.status(200).json(updatedDriver);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 12. GET /api/insights — Generate rule-based fleet operational insights
app.get('/api/insights', async (req, res) => {
  try {
    const vehicles = await db.Vehicles.findAll();
    const trips = await db.Trips.findAll();
    const drivers = await db.Drivers.findAll();
    
    const insights = logic.generateFleetInsights(vehicles, trips, drivers);
    return res.status(200).json(insights);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 12b. POST /api/insights/rates — Calculate freight rate suggestions
app.post('/api/insights/rates', (req, res) => {
  try {
    const { origin, destination, weight, goodsType } = req.body;
    if (!origin || !destination) {
      return res.status(400).json({ error: 'Origin and Destination are required' });
    }
    const calculation = logic.calculateFreightRate(origin, destination, weight, goodsType);
    return res.status(200).json(calculation);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 12c. GET /api/insights/delays/:tripId — Explain ETA delays for a trip
app.get('/api/insights/delays/:tripId', async (req, res) => {
  try {
    const { tripId } = req.params;
    const trip = await db.Trips.findById(tripId);
    if (!trip) {
      return res.status(404).json({ error: `Trip with ID ${tripId} not found` });
    }
    const explanation = logic.explainTripDelay(tripId, trip);
    return res.status(200).json(explanation);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 12d. GET /api/insights/drafts/:tripId — Draft customer communication messages
app.get('/api/insights/drafts/:tripId', async (req, res) => {
  try {
    const { tripId } = req.params;
    const trip = await db.Trips.findById(tripId);
    if (!trip) {
      return res.status(404).json({ error: `Trip with ID ${tripId} not found` });
    }
    const vehicle = trip.vehicleId ? await db.Vehicles.findById(trip.vehicleId) : null;
    const drafts = logic.generateCustomerDrafts(trip, vehicle);
    return res.status(200).json(drafts);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 13. GET /api/dashboard — Calculate live operational summary metrics for Dashboard
app.get('/api/dashboard', async (req, res) => {
  try {
    const vehicles = await db.Vehicles.findAll();
    const trips = await db.Trips.findAll();
    const drivers = await db.Drivers.findAll();

    const today = new Date();

    const totalVehicles = vehicles.length;
    const availableVehicles = vehicles.filter(v => v.availabilityStatus === 'available').length;
    const onTripVehicles = vehicles.filter(v => v.availabilityStatus === 'on_trip').length;
    const maintenanceVehicles = vehicles.filter(v => v.availabilityStatus === 'maintenance').length;

    const complianceAlerts = vehicles.filter(v => {
      const insExpiredOrMissing = !v.insuranceExpiryDate || new Date(v.insuranceExpiryDate) < today;
      const permExpiredOrMissing = !v.permitExpiryDate || new Date(v.permitExpiryDate) < today;
      return insExpiredOrMissing || permExpiredOrMissing;
    }).length;

    const activeTrips = trips.filter(t => t.status === 'active' || t.status === 'scheduled' || t.status === 'in_transit').length;
    const totalDrivers = drivers.length;
    const availableDrivers = drivers.filter(d => d.status === 'available').length;

    return res.status(200).json({
      totalVehicles,
      availableVehicles,
      onTripVehicles,
      maintenanceVehicles,
      complianceAlerts,
      activeTrips,
      totalDrivers,
      availableDrivers
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// 14. GET /api/maintenance/summary — Get summary statistics of maintenance statuses
app.get('/api/maintenance/summary', async (req, res) => {
  try {
    const vehicles = await db.Vehicles.findAll();
    const total = vehicles.length;
    const needsService = vehicles.filter(v => v.maintenanceStatus === 'needs_service').length;
    const inService = vehicles.filter(v => v.maintenanceStatus === 'in_service' || v.maintenanceStatus === 'under_repair').length;
    const good = vehicles.filter(v => v.maintenanceStatus === 'good').length;

    return res.status(200).json({
      total,
      needsService,
      inService,
      good
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// End of Server Script
