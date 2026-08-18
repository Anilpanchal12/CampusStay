const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

module.exports = sequelize.define('ExitRequest', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  studentId: { type: DataTypes.INTEGER, field: 'student_id', allowNull: false, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
  reason: { type: DataTypes.STRING(200), allowNull: true },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'Pending' },
  requestDate: { type: DataTypes.STRING(20), field: 'request_date', allowNull: true }
}, { tableName: 'exit_requests', timestamps: true, indexes: [{ fields: ['student_id', 'status'] }] });
