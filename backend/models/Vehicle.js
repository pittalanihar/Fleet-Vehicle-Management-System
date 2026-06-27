const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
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
    capacity: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    type: {
      type: DataTypes.STRING,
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
        const rawValue = this.getDataValue('maintenanceHistory');
        return rawValue ? JSON.parse(rawValue) : [];
      },
      set(value) {
        this.setDataValue('maintenanceHistory', JSON.stringify(value));
      }
    }
  }, {
    timestamps: true
  });

  return Vehicle;
};
