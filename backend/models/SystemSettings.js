const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

module.exports = sequelize.define('SystemSettings', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  settingKey: { type: DataTypes.STRING(50), field: 'setting_key', allowNull: false, unique: true },
  settingValue: { type: DataTypes.TEXT, field: 'setting_value', allowNull: true }
}, { tableName: 'system_settings', timestamps: false });
