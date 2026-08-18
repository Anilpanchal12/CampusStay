const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

module.exports = sequelize.define('LeaveRequest', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  studentId: { type: DataTypes.INTEGER, field: 'student_id', allowNull: false, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
  startDate: { type: DataTypes.STRING(20), field: 'start_date', allowNull: true },
  endDate: { type: DataTypes.STRING(20), field: 'end_date', allowNull: true },
  reason: { type: DataTypes.STRING(200), allowNull: true },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'Pending' }
}, { tableName: 'leave_requests', timestamps: true, indexes: [{ fields: ['student_id', 'status'] }, { fields: ['start_date', 'end_date'] }] });
