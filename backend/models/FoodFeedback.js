const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

module.exports = sequelize.define('FoodFeedback', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  studentId: { type: DataTypes.INTEGER, field: 'student_id', allowNull: false, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
  date: { type: DataTypes.STRING(20), allowNull: true },
  rating: { type: DataTypes.INTEGER, allowNull: true, validate: { min: 1, max: 5 } },
  comments: { type: DataTypes.STRING(300), allowNull: true }
}, { tableName: 'food_feedback', timestamps: false, indexes: [{ fields: ['student_id', 'date'] }] });
