const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

module.exports = sequelize.define('Bed', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  roomId: { type: DataTypes.INTEGER, field: 'room_id', allowNull: false, references: { model: 'rooms', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
  bedLabel: { type: DataTypes.STRING(10), field: 'bed_label', allowNull: true },
  status: { type: DataTypes.ENUM('Vacant', 'Occupied'), allowNull: false, defaultValue: 'Vacant' },
  studentId: { type: DataTypes.INTEGER, field: 'student_id', allowNull: true, unique: true, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'SET NULL' }
}, { tableName: 'beds', timestamps: false, indexes: [{ unique: true, fields: ['room_id', 'bed_label'] }, { fields: ['status'] }] });
