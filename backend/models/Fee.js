const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

module.exports = sequelize.define('Fee', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  studentId: { type: DataTypes.INTEGER, field: 'student_id', allowNull: false, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
  feeType: { type: DataTypes.STRING(50), field: 'fee_type', allowNull: true },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: true, validate: { min: 0 } },
  month: { type: DataTypes.STRING(20), allowNull: true },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'Pending' }
}, { tableName: 'fees', timestamps: true, indexes: [{ fields: ['student_id', 'month'] }, { fields: ['status'] }] });
