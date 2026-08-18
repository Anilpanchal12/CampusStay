const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

module.exports = sequelize.define('Complaint', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  studentId: { type: DataTypes.INTEGER, field: 'student_id', allowNull: false, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
  category: { type: DataTypes.STRING(50), allowNull: true },
  description: { type: DataTypes.STRING(300), allowNull: true },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'Open' }
}, { tableName: 'complaints', timestamps: true, indexes: [{ fields: ['student_id', 'status'] }] });
