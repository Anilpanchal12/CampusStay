const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

module.exports = sequelize.define('SpecialMealRequest', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  studentId: { type: DataTypes.INTEGER, field: 'student_id', allowNull: false, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
  date: { type: DataTypes.STRING(20), allowNull: true },
  description: { type: DataTypes.STRING(300), allowNull: true },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'Pending' }
}, { tableName: 'special_meal_requests', timestamps: true, indexes: [{ fields: ['student_id', 'status'] }, { fields: ['date'] }] });
