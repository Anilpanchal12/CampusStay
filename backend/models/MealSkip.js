const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

module.exports = sequelize.define('MealSkip', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  studentId: { type: DataTypes.INTEGER, field: 'student_id', allowNull: false, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
  date: { type: DataTypes.STRING(20), allowNull: false },
  mealType: { type: DataTypes.STRING(50), field: 'meal_type', allowNull: false },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'Recorded' }
}, { tableName: 'meal_skips', timestamps: false, indexes: [{ unique: true, fields: ['student_id', 'date'] }] });
