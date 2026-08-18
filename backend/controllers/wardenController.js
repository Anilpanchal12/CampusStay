const bcrypt = require('bcrypt');
const { User } = require('../models');
const { success, failure } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { getWardenDashboard, performWardenAction, deactivateStudent, activateStudent, deleteStudentWithExport } = require('../services/wardenService');

const data = asyncHandler(async (req, res) => success(res, { data: await getWardenDashboard(req.user) }));

const updateProfile = asyncHandler(async (req, res) => {
  const user = req.user;
  const { email, name, phone, password } = req.body;
  if (email !== undefined && email.trim().toLowerCase() !== user.email) {
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ where: { email: normalizedEmail } })) return failure(res, { statusCode: 400, message: 'Email already in use' });
    user.email = normalizedEmail;
  }
  if (name !== undefined && name.trim()) user.name = name.trim();
  if (phone !== undefined) user.phone = phone.trim();
  if (password?.trim()) user.password = await bcrypt.hash(password.trim(), Number(process.env.BCRYPT_ROUNDS || 12));
  await user.save();
  return success(res, { message: 'Warden profile updated successfully', data: {} });
});

const manageStudent = asyncHandler(async (req, res) => {
  const studentId = Number(req.params.sid);
  if (req.method === 'DELETE') {
    await deactivateStudent(studentId);
    return success(res, { message: 'Student deactivated and bed vacated successfully.', data: {} });
  }
  const student = await User.findByPk(studentId);
  if (!student || student.role !== 'student') return failure(res, { statusCode: 404, message: 'Student not found' });
  const fields = {
    name: 'name', gender: 'gender', phone: 'phone', course: 'course',
    guardian_name: 'guardianName', guardian_phone: 'guardianPhone', is_active: 'isActive'
  };
  for (const [source, target] of Object.entries(fields)) {
    if (req.body[source] !== undefined) student[target] = typeof req.body[source] === 'string' ? req.body[source].trim() : req.body[source];
  }
  await student.save();
  return success(res, { message: 'Student record updated successfully.', data: {} });
});

const activate = asyncHandler(async (req, res) => success(res, { message: await activateStudent(Number(req.params.sid)), data: {} }));

const action = asyncHandler(async (req, res) => {
  const allowedTypes = ['room', 'leave', 'complaint', 'special_meal'];
  if (allowedTypes.includes(req.params.actType)) {
    await performWardenAction(req.params.actType, Number(req.params.itemId), req.body.action);
  }
  return success(res, { message: 'Updated successfully', data: {} });
});

const deleteStudent = asyncHandler(async (req, res) => {
  const exportData = await deleteStudentWithExport(Number(req.params.sid));
  return success(res, { message: 'Student deleted and bed vacated.', data: { export_data: exportData } });
});

module.exports = { data, updateProfile, manageStudent, activate, action, deleteStudent };
