const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

module.exports = sequelize.define('Room', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  block: { type: DataTypes.STRING(50), allowNull: false },
  floor: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 0 } },
  roomNumber: { type: DataTypes.STRING(20), field: 'room_number', allowNull: false },
  roomType: { type: DataTypes.STRING(50), field: 'room_type', allowNull: true },
  capacity: { type: DataTypes.INTEGER, allowNull: true, validate: { min: 1 } }
}, { tableName: 'rooms', timestamps: false, indexes: [{ unique: true, fields: ['block', 'floor', 'room_number'] }] });
