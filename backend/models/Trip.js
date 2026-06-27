const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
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

  return Trip;
};
