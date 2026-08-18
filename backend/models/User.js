const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

module.exports = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  studentIdNum: { type: DataTypes.STRING(50), field: 'student_id_num', unique: true, allowNull: true },
  name: { type: DataTypes.STRING(100), allowNull: false, validate: { notEmpty: true } },
  gender: { type: DataTypes.STRING(20), allowNull: true },
  email: { type: DataTypes.STRING(120), allowNull: false, unique: true, validate: { isEmail: true } },
  password: { type: DataTypes.STRING(200), allowNull: false },
  role: { type: DataTypes.ENUM('student', 'warden'), allowNull: false, defaultValue: 'student' },
  phone: { type: DataTypes.STRING(20), allowNull: true },
  course: { type: DataTypes.STRING(100), allowNull: true },
  guardianName: { type: DataTypes.STRING(100), field: 'guardian_name', allowNull: true },
  guardianPhone: { type: DataTypes.STRING(20), field: 'guardian_phone', allowNull: true },
  joinDate: { type: DataTypes.STRING(20), field: 'join_date', allowNull: true },
  isActive: { type: DataTypes.BOOLEAN, field: 'is_active', allowNull: false, defaultValue: true },
  previousBedId: { type: DataTypes.INTEGER, field: 'previous_bed_id', allowNull: true }
}, { tableName: 'users', timestamps: false, indexes: [{ fields: ['role'] }, { fields: ['is_active'] }, { fields: ['previous_bed_id'] }] });
