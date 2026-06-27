const { Sequelize, Op } = require('sequelize');
const { sequelize, Vehicle, Trip, Driver } = require('./models');

function serializeVehicle(v) {
  if (!v) return null;
  const plain = v.get({ plain: true });
  plain.id = plain.id.toString();
  return plain;
}

function serializeTrip(t) {
  if (!t) return null;
  const plain = t.get({ plain: true });
  plain.id = plain.id.toString();
  if (plain.vehicleId !== null && plain.vehicleId !== undefined) {
    plain.vehicleId = plain.vehicleId.toString();
  }
  plain.driverAssignment = plain.driverName;
  return plain;
}

function serializeDriver(d) {
  if (!d) return null;
  const plain = d.get({ plain: true });
  plain.id = plain.id.toString();
  if (plain.assignedVehicleId !== null && plain.assignedVehicleId !== undefined) {
    plain.assignedVehicleId = plain.assignedVehicleId.toString();
  }
  return plain;
}

// Vehicle operations
const Vehicles = {
  create: async (vehicleData) => {
    if (!vehicleData.truckNumber) {
      throw new Error('Truck number is required');
    }

    const existing = await Vehicle.findOne({
      where: Sequelize.where(
        Sequelize.fn('LOWER', Sequelize.col('truckNumber')),
        vehicleData.truckNumber.toLowerCase()
      )
    });
    if (existing) {
      throw new Error(`Vehicle with truck number '${vehicleData.truckNumber}' already exists`);
    }

    try {
      const v = await Vehicle.create({
        truckNumber: vehicleData.truckNumber,
        capacity: vehicleData.capacity !== undefined ? Number(vehicleData.capacity) : null,
        type: vehicleData.type || null,
        insuranceExpiryDate: vehicleData.insuranceExpiryDate || null,
        permitExpiryDate: vehicleData.permitExpiryDate || null,
        availabilityStatus: vehicleData.availabilityStatus || 'available',
        maintenanceStatus: vehicleData.maintenanceStatus || 'good',
        maintenanceHistory: vehicleData.maintenanceHistory || []
      });

      return serializeVehicle(v);
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        throw new Error(`Vehicle with truck number '${vehicleData.truckNumber}' already exists`);
      }
      throw error;
    }
  },

  findAll: async () => {
    const list = await Vehicle.findAll();
    return list.map(serializeVehicle);
  },

  findById: async (id) => {
    const v = await Vehicle.findByPk(id);
    return serializeVehicle(v);
  },

  updateStatus: async (id, statusData) => {
    const v = await Vehicle.findByPk(id);
    if (!v) {
      return null;
    }

    if (statusData.availabilityStatus !== undefined) {
      v.availabilityStatus = statusData.availabilityStatus;
    }
    if (statusData.maintenanceStatus !== undefined) {
      if (v.maintenanceStatus !== statusData.maintenanceStatus) {
        const history = v.maintenanceHistory || [];
        history.push({
          status: statusData.maintenanceStatus,
          note: 'Status updated via status manager',
          updatedAt: new Date().toISOString()
        });
        v.maintenanceHistory = history;
      }
      v.maintenanceStatus = statusData.maintenanceStatus;
    }

    await v.save();
    return serializeVehicle(v);
  },

  logMaintenance: async (id, maintenanceStatus, maintenanceNote) => {
    const v = await Vehicle.findByPk(id);
    if (!v) {
      return null;
    }

    v.maintenanceStatus = maintenanceStatus;
    const history = v.maintenanceHistory || [];
    history.push({
      status: maintenanceStatus,
      note: maintenanceNote || 'No details provided',
      updatedAt: new Date().toISOString()
    });
    v.maintenanceHistory = history;

    await v.save();
    return serializeVehicle(v);
  },

  update: async (id, data) => {
    const v = await Vehicle.findByPk(id);
    if (!v) {
      return null;
    }

    if (data.truckNumber) {
      const existing = await Vehicle.findOne({
        where: {
          [Op.and]: [
            Sequelize.where(
              Sequelize.fn('LOWER', Sequelize.col('truckNumber')),
              data.truckNumber.toLowerCase()
            ),
            { id: { [Op.ne]: id } }
          ]
        }
      });
      if (existing) {
        throw new Error(`Vehicle with truck number '${data.truckNumber}' already exists`);
      }
    }

    if (data.truckNumber !== undefined) v.truckNumber = data.truckNumber;
    if (data.capacity !== undefined) v.capacity = data.capacity !== null ? Number(data.capacity) : null;
    if (data.type !== undefined) v.type = data.type;
    if (data.insuranceExpiryDate !== undefined) v.insuranceExpiryDate = data.insuranceExpiryDate;
    if (data.permitExpiryDate !== undefined) v.permitExpiryDate = data.permitExpiryDate;

    await v.save();
    return serializeVehicle(v);
  },

  remove: async (id) => {
    const vehicle = await Vehicle.findByPk(id);
    if (!vehicle) return null;

    // Release any assigned drivers first
    await Driver.update(
      { assignedVehicleId: null, status: 'available' },
      { where: { assignedVehicleId: id } }
    );

    // Cascade-delete all trips for that vehicle first (Option a)
    await Trip.destroy({ where: { vehicleId: id } });

    await vehicle.destroy();
    return true;
  },

  delete: async (id) => {
    return await Vehicles.remove(id);
  }
};

// Trip operations
const Trips = {
  create: async (tripData) => {
    if (!tripData.vehicleId) {
      throw new Error('Vehicle ID is required');
    }
    const t = await Trip.create({
      driverName: tripData.driverName || tripData.driverAssignment || null,
      origin: tripData.origin || null,
      destination: tripData.destination || null,
      eta: tripData.eta || null,
      goodsType: tripData.goodsType || null,
      weightTons: tripData.weightTons !== undefined && tripData.weightTons !== null ? Number(tripData.weightTons) : null,
      freightCharges: tripData.freightCharges !== undefined && tripData.freightCharges !== null ? Number(tripData.freightCharges) : null,
      gstDetails: tripData.gstDetails || null,
      advancePayment: tripData.advancePayment !== undefined && tripData.advancePayment !== null ? Number(tripData.advancePayment) : null,
      balancePayment: tripData.balancePayment !== undefined && tripData.balancePayment !== null ? Number(tripData.balancePayment) : null,
      podPhotoUrl: tripData.podPhotoUrl || null,
      receiverSignature: tripData.receiverSignature || null,
      status: tripData.status || 'scheduled',
      vehicleId: Number(tripData.vehicleId)
    });

    return serializeTrip(t);
  },

  findAll: async () => {
    const list = await Trip.findAll();
    return list.map(serializeTrip);
  },

  findById: async (id) => {
    const t = await Trip.findByPk(id);
    return serializeTrip(t);
  },

  findByVehicleId: async (vehicleId) => {
    const list = await Trip.findAll({
      where: { vehicleId }
    });
    return list.map(serializeTrip);
  },

  complete: async (id, updates = {}) => {
    const t = await Trip.findByPk(id);
    if (!t) {
      return null;
    }
    t.status = 'completed';
    t.completedAt = new Date().toISOString();
    if (updates.podPhotoUrl !== undefined) t.podPhotoUrl = updates.podPhotoUrl;
    if (updates.receiverSignature !== undefined) t.receiverSignature = updates.receiverSignature;
    if (updates.balancePayment !== undefined) t.balancePayment = updates.balancePayment !== null ? Number(updates.balancePayment) : null;
    await t.save();
    return serializeTrip(t);
  },

  updateStatus: async (id, status, updates = {}) => {
    const t = await Trip.findByPk(id);
    if (!t) {
      return null;
    }
    t.status = status;
    if (status === 'completed') {
      t.completedAt = new Date().toISOString();
    }
    if (updates.podPhotoUrl !== undefined) t.podPhotoUrl = updates.podPhotoUrl;
    if (updates.receiverSignature !== undefined) t.receiverSignature = updates.receiverSignature;
    if (updates.balancePayment !== undefined) t.balancePayment = updates.balancePayment !== null ? Number(updates.balancePayment) : null;
    if (updates.freightCharges !== undefined) t.freightCharges = updates.freightCharges !== null ? Number(updates.freightCharges) : null;
    if (updates.gstDetails !== undefined) t.gstDetails = updates.gstDetails;
    if (updates.advancePayment !== undefined) t.advancePayment = updates.advancePayment !== null ? Number(updates.advancePayment) : null;
    if (updates.goodsType !== undefined) t.goodsType = updates.goodsType;
    if (updates.weightTons !== undefined) t.weightTons = updates.weightTons !== null ? Number(updates.weightTons) : null;
    await t.save();
    return serializeTrip(t);
  }
};

// Driver operations
const Drivers = {
  create: async (driverData) => {
    if (!driverData.name) {
      throw new Error('Driver name is required');
    }
    if (!driverData.licenseNumber) {
      throw new Error('Driver license number is required');
    }

    const existing = await Driver.findOne({
      where: sequelize.where(
        sequelize.fn('lower', sequelize.col('licenseNumber')),
        sequelize.fn('lower', driverData.licenseNumber)
      )
    });
    if (existing) {
      throw new Error(`Driver with license number '${driverData.licenseNumber}' already exists`);
    }

    const d = await Driver.create({
      name: driverData.name,
      licenseNumber: driverData.licenseNumber,
      phone: driverData.phone || null,
      status: driverData.status || 'available',
      assignedVehicleId: driverData.assignedVehicleId ? Number(driverData.assignedVehicleId) : null
    });

    return serializeDriver(d);
  },

  findAll: async () => {
    const list = await Driver.findAll();
    return list.map(serializeDriver);
  },

  findById: async (id) => {
    const d = await Driver.findByPk(id);
    return serializeDriver(d);
  },

  updateAssignment: async (id, updateData) => {
    const d = await Driver.findByPk(id);
    if (!d) {
      return null;
    }

    if (updateData.status !== undefined) {
      d.status = updateData.status;
    }
    if (updateData.assignedVehicleId !== undefined) {
      d.assignedVehicleId = updateData.assignedVehicleId ? Number(updateData.assignedVehicleId) : null;
    }

    await d.save();
    return serializeDriver(d);
  }
};

module.exports = {
  Vehicles,
  Trips,
  Drivers,
  sync: async () => {
    try {
      await sequelize.authenticate();
      console.log('Database connection has been established successfully.');
      const syncOptions = process.env.NODE_ENV !== 'production' ? { alter: true } : {};
      await sequelize.sync(syncOptions);
      console.log('Database schema synchronized successfully.');
    } catch (error) {
      console.warn('Unable to connect or sync to the database:', error.message);
      console.log('>>> Falling back to local JSON database (database.json) for Offline/Demo Mode...');
      try {
        const helper = require('./database.json-helper');
        Object.assign(Vehicles, helper.Vehicles);
        Object.assign(Trips, helper.Trips);
        Object.assign(Drivers, helper.Drivers);
        console.log('>>> Local JSON database loaded successfully.');
        return;
      } catch (innerError) {
        console.error('Failed to load JSON database helper:', innerError);
        throw error;
      }
    }

    try {
      const vehicleCount = await Vehicle.count();
      if (vehicleCount === 0) {
        const fs = require('fs');
        const path = require('path');
        const legacyFile = path.resolve(__dirname, 'database.json');
        if (fs.existsSync(legacyFile)) {
          console.log('Seed database: Importing records from legacy database.json...');
          const raw = fs.readFileSync(legacyFile, 'utf8');
          const data = JSON.parse(raw);
          
          if (Array.isArray(data.vehicles)) {
            for (const v of data.vehicles) {
              await Vehicle.create({
                id: Number(v.id) || undefined,
                truckNumber: v.truckNumber,
                capacity: v.capacity !== undefined ? Number(v.capacity) : null,
                type: v.type || null,
                insuranceExpiryDate: v.insuranceExpiryDate || null,
                permitExpiryDate: v.permitExpiryDate || null,
                availabilityStatus: v.availabilityStatus || 'available',
                maintenanceStatus: v.maintenanceStatus || 'good',
                maintenanceHistory: v.maintenanceHistory || []
              });
            }
          }
          
          if (Array.isArray(data.trips)) {
            for (const t of data.trips) {
              await Trip.create({
                id: Number(t.id) || undefined,
                driverName: t.driverName || t.driverAssignment || null,
                origin: t.origin || null,
                destination: t.destination || null,
                eta: t.eta || null,
                goodsType: t.goodsType || null,
                weightTons: t.weightTons !== undefined && t.weightTons !== null ? Number(t.weightTons) : null,
                status: t.status || 'scheduled',
                completedAt: t.completedAt || null,
                vehicleId: t.vehicleId ? Number(t.vehicleId) : null
              });
            }
          }
          
          if (Array.isArray(data.drivers)) {
            for (const d of data.drivers) {
              await Driver.create({
                id: Number(d.id) || undefined,
                name: d.name,
                licenseNumber: d.licenseNumber,
                phone: d.phone || null,
                status: d.status || 'available',
                assignedVehicleId: d.assignedVehicleId ? Number(d.assignedVehicleId) : null
              });
            }
          }
          console.log('Seed database: Legacy data successfully imported!');
        }
      }
    } catch (err) {
      console.warn('Seed database warning: Could not seed database from legacy JSON:', err.message);
    }
  }
};
