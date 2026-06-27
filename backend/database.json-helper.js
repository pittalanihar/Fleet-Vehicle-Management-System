const fs = require('fs');
const path = require('path');
const legacyFile = path.resolve(__dirname, 'database.json');

function readDB() {
  if (!fs.existsSync(legacyFile)) {
    fs.writeFileSync(legacyFile, JSON.stringify({ vehicles: [], trips: [], drivers: [] }, null, 2));
  }
  const raw = fs.readFileSync(legacyFile, 'utf8');
  return JSON.parse(raw);
}

function writeDB(data) {
  fs.writeFileSync(legacyFile, JSON.stringify(data, null, 2));
}

const Vehicles = {
  create: async (vehicleData) => {
    const db = readDB();
    if (!vehicleData.truckNumber) {
      throw new Error('Truck number is required');
    }
    const existing = db.vehicles.find(v => v.truckNumber.toLowerCase() === vehicleData.truckNumber.toLowerCase());
    if (existing) {
      throw new Error(`Vehicle with truck number '${vehicleData.truckNumber}' already exists`);
    }
    const newV = {
      id: Date.now().toString(),
      truckNumber: vehicleData.truckNumber,
      capacity: vehicleData.capacity !== undefined ? Number(vehicleData.capacity) : null,
      type: vehicleData.type || null,
      insuranceExpiryDate: vehicleData.insuranceExpiryDate || null,
      permitExpiryDate: vehicleData.permitExpiryDate || null,
      availabilityStatus: vehicleData.availabilityStatus || 'available',
      maintenanceStatus: vehicleData.maintenanceStatus || 'good',
      maintenanceHistory: vehicleData.maintenanceHistory || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.vehicles.push(newV);
    writeDB(db);
    return newV;
  },
  findAll: async () => {
    const db = readDB();
    return db.vehicles;
  },
  findById: async (id) => {
    const db = readDB();
    return db.vehicles.find(v => String(v.id) === String(id)) || null;
  },
  updateStatus: async (id, statusData) => {
    const db = readDB();
    const v = db.vehicles.find(item => String(item.id) === String(id));
    if (!v) return null;
    if (statusData.availabilityStatus !== undefined) v.availabilityStatus = statusData.availabilityStatus;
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
    v.updatedAt = new Date().toISOString();
    writeDB(db);
    return v;
  },
  logMaintenance: async (id, maintenanceStatus, maintenanceNote) => {
    const db = readDB();
    const v = db.vehicles.find(item => String(item.id) === String(id));
    if (!v) return null;
    v.maintenanceStatus = maintenanceStatus;
    const history = v.maintenanceHistory || [];
    history.push({
      status: maintenanceStatus,
      note: maintenanceNote || 'No details provided',
      updatedAt: new Date().toISOString()
    });
    v.maintenanceHistory = history;
    v.updatedAt = new Date().toISOString();
    writeDB(db);
    return v;
  },
  update: async (id, data) => {
    const db = readDB();
    const v = db.vehicles.find(item => String(item.id) === String(id));
    if (!v) return null;
    if (data.truckNumber) {
      const existing = db.vehicles.find(item => item.truckNumber.toLowerCase() === data.truckNumber.toLowerCase() && String(item.id) !== String(id));
      if (existing) {
        throw new Error(`Vehicle with truck number '${data.truckNumber}' already exists`);
      }
    }
    if (data.truckNumber !== undefined) v.truckNumber = data.truckNumber;
    if (data.capacity !== undefined) v.capacity = data.capacity !== null ? Number(data.capacity) : null;
    if (data.type !== undefined) v.type = data.type;
    if (data.insuranceExpiryDate !== undefined) v.insuranceExpiryDate = data.insuranceExpiryDate;
    if (data.permitExpiryDate !== undefined) v.permitExpiryDate = data.permitExpiryDate;
    v.updatedAt = new Date().toISOString();
    writeDB(db);
    return v;
  },
  remove: async (id) => {
    const db = readDB();
    const index = db.vehicles.findIndex(item => String(item.id) === String(id));
    if (index === -1) return null;
    
    // Release drivers
    db.drivers.forEach(d => {
      if (String(d.assignedVehicleId) === String(id)) {
        d.assignedVehicleId = null;
        d.status = 'available';
      }
    });

    // Cascade delete trips
    db.trips = db.trips.filter(t => String(t.vehicleId) !== String(id));
    
    db.vehicles.splice(index, 1);
    writeDB(db);
    return true;
  },
  delete: async (id) => {
    return await Vehicles.remove(id);
  }
};

const Trips = {
  create: async (tripData) => {
    const db = readDB();
    if (!tripData.vehicleId) {
      throw new Error('Vehicle ID is required');
    }
    const newT = {
      id: Date.now().toString(),
      driverName: tripData.driverName || tripData.driverAssignment || null,
      driverAssignment: tripData.driverName || tripData.driverAssignment || null,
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
      vehicleId: String(tripData.vehicleId),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.trips.push(newT);
    writeDB(db);
    return newT;
  },
  findAll: async () => {
    const db = readDB();
    return db.trips;
  },
  findById: async (id) => {
    const db = readDB();
    return db.trips.find(t => String(t.id) === String(id)) || null;
  },
  findByVehicleId: async (vehicleId) => {
    const db = readDB();
    return db.trips.filter(t => String(t.vehicleId) === String(vehicleId));
  },
  complete: async (id, updates = {}) => {
    const db = readDB();
    const t = db.trips.find(item => String(item.id) === String(id));
    if (!t) return null;
    t.status = 'completed';
    t.completedAt = new Date().toISOString();
    t.updatedAt = new Date().toISOString();
    if (updates.podPhotoUrl !== undefined) t.podPhotoUrl = updates.podPhotoUrl;
    if (updates.receiverSignature !== undefined) t.receiverSignature = updates.receiverSignature;
    if (updates.balancePayment !== undefined) t.balancePayment = updates.balancePayment !== null ? Number(updates.balancePayment) : null;
    writeDB(db);
    return t;
  },
  updateStatus: async (id, status, updates = {}) => {
    const db = readDB();
    const t = db.trips.find(item => String(item.id) === String(id));
    if (!t) return null;
    t.status = status;
    if (status === 'completed') {
      t.completedAt = new Date().toISOString();
    }
    t.updatedAt = new Date().toISOString();
    if (updates.podPhotoUrl !== undefined) t.podPhotoUrl = updates.podPhotoUrl;
    if (updates.receiverSignature !== undefined) t.receiverSignature = updates.receiverSignature;
    if (updates.balancePayment !== undefined) t.balancePayment = updates.balancePayment !== null ? Number(updates.balancePayment) : null;
    if (updates.freightCharges !== undefined) t.freightCharges = updates.freightCharges !== null ? Number(updates.freightCharges) : null;
    if (updates.gstDetails !== undefined) t.gstDetails = updates.gstDetails;
    if (updates.advancePayment !== undefined) t.advancePayment = updates.advancePayment !== null ? Number(updates.advancePayment) : null;
    if (updates.goodsType !== undefined) t.goodsType = updates.goodsType;
    if (updates.weightTons !== undefined) t.weightTons = updates.weightTons !== null ? Number(updates.weightTons) : null;
    writeDB(db);
    return t;
  }
};

const Drivers = {
  create: async (driverData) => {
    const db = readDB();
    const name = driverData.name || driverData.driverName;
    if (!name) throw new Error('Driver name is required');
    if (!driverData.licenseNumber) throw new Error('Driver license number is required');

    const existing = db.drivers.find(d => d.licenseNumber.toLowerCase() === driverData.licenseNumber.toLowerCase());
    if (existing) throw new Error(`Driver with license number '${driverData.licenseNumber}' already exists`);

    const newD = {
      id: Date.now().toString(),
      name,
      licenseNumber: driverData.licenseNumber,
      phone: driverData.phone || null,
      status: driverData.status || 'available',
      assignedVehicleId: driverData.assignedVehicleId ? String(driverData.assignedVehicleId) : null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.drivers.push(newD);
    writeDB(db);
    return newD;
  },
  findAll: async () => {
    const db = readDB();
    return db.drivers;
  },
  findById: async (id) => {
    const db = readDB();
    return db.drivers.find(d => String(d.id) === String(id)) || null;
  },
  updateAssignment: async (id, updateData) => {
    const db = readDB();
    const d = db.drivers.find(item => String(item.id) === String(id));
    if (!d) return null;
    if (updateData.status !== undefined) d.status = updateData.status;
    if (updateData.assignedVehicleId !== undefined) {
      d.assignedVehicleId = updateData.assignedVehicleId ? String(updateData.assignedVehicleId) : null;
    }
    d.updatedAt = new Date().toISOString();
    writeDB(db);
    return d;
  }
};

module.exports = { Vehicles, Trips, Drivers };
