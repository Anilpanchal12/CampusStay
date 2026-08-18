const bcrypt = require('bcrypt');
const { User } = require('../models');
const { sequelize } = require('../config/database');
const { success, failure } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { localDateString } = require('../services/dateService');

const register = asyncHandler(async (req, res) => {
  const { student_id_num: studentIdNum, name, email, password, gender = 'Male', phone = '', course = '', guardian_name: guardianName = '', guardian_phone: guardianPhone = '' } = req.body;
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedStudentId = studentIdNum.trim();
  if (await User.findOne({ where: sequelize.where(sequelize.fn('LOWER', sequelize.col('email')), normalizedEmail) })) return failure(res, { statusCode: 400, message: 'Email already registered' });
  if (await User.findOne({ where: { studentIdNum: normalizedStudentId } })) return failure(res, { statusCode: 400, message: 'Student Roll No already registered' });
  const hashedPassword = await bcrypt.hash(password, Number(process.env.BCRYPT_ROUNDS || 12));
  await User.create({
    studentIdNum: normalizedStudentId, name: name.trim(), gender: gender.trim(), email: normalizedEmail,
    phone: phone.trim(), course: course.trim(), guardianName: guardianName.trim(), guardianPhone: guardianPhone.trim(),
    password: hashedPassword, role: 'student', joinDate: localDateString()
  });
  return success(res, { statusCode: 201, message: 'Registered successfully', data: {} });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: sequelize.where(sequelize.fn('LOWER', sequelize.col('email')), email.trim().toLowerCase()) });
  if (!user || !(await bcrypt.compare(password, user.password))) return failure(res, { statusCode: 401, message: 'Invalid credentials' });
  if (!user.isActive) return failure(res, { statusCode: 403, message: 'Account has been deactivated by the Warden.' });
  
  req.session.userId = user.id;
  
  return success(res, { message: 'Login successful', data: { role: user.role, name: user.name } });
});

const logout = asyncHandler(async (req, res) => {
  req.session.destroy((err) => {
    if (err) return failure(res, { statusCode: 500, message: 'Could not log out' });
    res.clearCookie('connect.sid');
    return success(res, { message: 'Logged out', data: {} });
  });
});

const me = asyncHandler(async (req, res) => success(res, { data: { role: req.user.role } }));

module.exports = { register, login, logout, me };
