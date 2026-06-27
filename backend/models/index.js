const sequelize = require('../config/database');

// Import model definitions
const Vehicle = require('./Vehicle')(sequelize);
const Trip = require('./Trip')(sequelize);
const Driver = require('./Driver')(sequelize);

// Set up associations
Vehicle.hasMany(Trip, { foreignKey: 'vehicleId', as: 'trips' });
Trip.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });

Vehicle.hasMany(Driver, { foreignKey: 'assignedVehicleId', as: 'drivers' });
Driver.belongsTo(Vehicle, { foreignKey: 'assignedVehicleId', as: 'vehicle' });

module.exports = {
  sequelize,
  Vehicle,
  Trip,
  Driver
};
