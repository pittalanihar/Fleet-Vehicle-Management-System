const { Sequelize, DataTypes, Op } = require('sequelize');
require('dotenv').config();

// 1. Initialize a Sequelize instance connecting via DATABASE_URL with standard PostgreSQL SSL options for Render
const databaseUrl = process.env.DATABASE_URL;
let sequelize;

if (databaseUrl) {
  sequelize = new Sequelize(databaseUrl, {
    dialect: 'postgres',
    logging: process.env.NODE_ENV !== 'production' ? console.log : false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    }
  });
} else {
  // Fallback to MySQL configuration when DATABASE_URL is not set
  sequelize = new Sequelize(
    process.env.DB_NAME || 'fleet_management',
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306', 10),
      dialect: 'mysql',
      logging: process.env.NODE_ENV !== 'production' ? console.log : false,
    }
  );
}

// 2 & 3. Define a Sequelize model named Vehicle mimicking existing fields with defaults
const Vehicle = sequelize.define('Vehicle', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  truckNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  type: {
    type: DataTypes.STRING,
    allowNull: true
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'Available'
  },
  // Supporting columns for full app compatibility
  capacity: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  insuranceExpiryDate: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  permitExpiryDate: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  availabilityStatus: {
    type: DataTypes.ENUM('available', 'on_trip', 'maintenance'),
    defaultValue: 'available'
  },
  maintenanceStatus: {
    type: DataTypes.ENUM('good', 'needs_service', 'in_service', 'under_repair'),
    defaultValue: 'good'
  },
  maintenanceHistory: {
    type: DataTypes.TEXT,
    defaultValue: '[]',
    get() {
      const val = this.getDataValue('maintenanceHistory');
      return val ? JSON.parse(val) : [];
    },
    set(val) {
      this.setDataValue('maintenanceHistory', JSON.stringify(val));
    }
  }
}, {
  timestamps: true
});

// Define Trip Model
const Trip = sequelize.define('Trip', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  driverName: {
    type: DataTypes.STRING,
    allowNull: true
  },
  origin: {
    type: DataTypes.STRING,
    allowNull: true
  },
  destination: {
    type: DataTypes.STRING,
    allowNull: true
  },
  eta: {
    type: DataTypes.DATE,
    allowNull: true
  },
  goodsType: {
    type: DataTypes.STRING,
    allowNull: true
  },
  weightTons: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  freightCharges: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  gstDetails: {
    type: DataTypes.STRING,
    allowNull: true
  },
  advancePayment: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  balancePayment: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  podPhotoUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  receiverSignature: {
    type: DataTypes.STRING,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('scheduled', 'in_transit', 'completed', 'cancelled'),
    defaultValue: 'scheduled'
  },
  vehicleId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Vehicles',
      key: 'id'
    }
  },
  completedAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  timestamps: true
});

// Define Driver Model
const Driver = sequelize.define('Driver', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  licenseNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'available'
  },
  assignedVehicleId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Vehicles',
      key: 'id'
    }
  }
}, {
  timestamps: true
});

// Setup associations
Vehicle.hasMany(Trip, { foreignKey: 'vehicleId', as: 'trips' });
Trip.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });

Vehicle.hasMany(Driver, { foreignKey: 'assignedVehicleId', as: 'drivers' });
Driver.belongsTo(Vehicle, { foreignKey: 'assignedVehicleId', as: 'vehicle' });

function serializeVehicle(v) {
  if (!v) return null;
  const plain = typeof v.get === 'function' ? v.get({ plain: true }) : v;
  plain.id = plain.id.toString();
  return plain;
}

function serializeTrip(t) {
  if (!t) return null;
  const plain = typeof t.get === 'function' ? t.get({ plain: true }) : t;
  plain.id = plain.id.toString();
  if (plain.vehicleId !== null && plain.vehicleId !== undefined) {
    plain.vehicleId = plain.vehicleId.toString();
  }
  plain.driverAssignment = plain.driverName;
  return plain;
}

function serializeDriver(d) {
  if (!d) return null;
  const plain = typeof d.get === 'function' ? d.get({ plain: true }) : d;
  plain.id = plain.id.toString();
  if (plain.assignedVehicleId !== null && plain.assignedVehicleId !== undefined) {
    plain.assignedVehicleId = plain.assignedVehicleId.toString();
  }
  return plain;
}

// 5. Implement rewrite of Vehicles operations using async/await Sequelize commands
const Vehicles = {
  // 4. Implement a case-insensitive check in the create function using Sequelize methods to make sure the truck number doesn't already exist
  create: async (vehicleData) => {
    if (!vehicleData.truckNumber) {
      throw new Error('Truck number is required');
    }

    const existing = await Vehicle.findOne({
      where: sequelize.where(
        sequelize.fn('LOWER', sequelize.col('truckNumber')),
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
        status: vehicleData.status || 'Available',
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

  list: async () => {
    const list = await Vehicle.findAll();
    return list.map(serializeVehicle);
  },

  findAll: async () => {
    return await Vehicles.list();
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
            sequelize.where(
              sequelize.fn('LOWER', sequelize.col('truckNumber')),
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
    if (data.status !== undefined) v.status = data.status;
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

    // Cascade-delete all trips for that vehicle first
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
      
      // 6. Make sure to call sequelize.sync({ alter: true }) to create the database tables automatically
      await sequelize.sync({ alter: true });
      console.log('Database schema synchronized successfully with alter: true.');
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
                status: v.status || 'Available',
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
