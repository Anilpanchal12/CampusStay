const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

module.exports = sequelize.define('RoomRequest', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  studentId: { type: DataTypes.INTEGER, field: 'student_id', allowNull: false, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
  reqType: { type: DataTypes.STRING(50), field: 'req_type', allowNull: true },
  prefRoomType: { type: DataTypes.STRING(50), field: 'pref_room_type', allowNull: true },
  reason: { type: DataTypes.STRING(200), allowNull: true },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'Pending' }
}, { tableName: 'room_requests', timestamps: true, indexes: [{ fields: ['student_id', 'status'] }] });
