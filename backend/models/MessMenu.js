const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

module.exports = sequelize.define('MessMenu', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  day: { type: DataTypes.STRING(20), allowNull: true, unique: true },
  breakfast: { type: DataTypes.STRING(200), allowNull: true },
  lunch: { type: DataTypes.STRING(200), allowNull: true },
  dinner: { type: DataTypes.STRING(200), allowNull: true }
}, { tableName: 'mess_menus', timestamps: false });
