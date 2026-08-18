const { Op } = require('sequelize');
const { Bed, RoomRequest, LeaveRequest, Fee, Complaint, MealSkip, SpecialMealRequest, FoodFeedback, ExitRequest } = require('../models');
const { success, failure } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { getStudentDashboard } = require('../services/studentService');
const { localDateString } = require('../services/dateService');
const AppError = require('../utils/AppError');

const MAX_LEAVE_DAYS = 30;

const data = asyncHandler(async (req, res) => success(res, { data: await getStudentDashboard(req.user) }));

const requestRoom = asyncHandler(async (req, res) => {
  // Prevent duplicate pending requests — one pending at a time
  const pending = await RoomRequest.findOne({ where: { studentId: req.user.id, status: 'Pending' } });
  if (pending) return failure(res, { statusCode: 409, message: 'You already have a pending room request. Please wait for it to be processed before submitting a new one.' });

  const currentBed = await Bed.findOne({ where: { studentId: req.user.id } });
  await RoomRequest.create({ studentId: req.user.id, reqType: currentBed ? 'Room Change' : 'New Allocation', prefRoomType: req.body.pref_room_type, reason: req.body.reason || '' });
  return success(res, { statusCode: 201, message: 'Request submitted', data: {} });
});

const requestLeave = asyncHandler(async (req, res) => {
  const { start, end, reason } = req.body;

  // Validate leave duration — max 30 days
  const startDate = new Date(`${start}T00:00:00Z`);
  const endDate = new Date(`${end}T00:00:00Z`);
  const durationDays = Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
  if (durationDays > MAX_LEAVE_DAYS) {
    return failure(res, { statusCode: 422, message: `Leave cannot exceed ${MAX_LEAVE_DAYS} days. Your requested duration is ${durationDays} days.` });
  }

  // Prevent duplicate pending leave requests
  const pending = await LeaveRequest.findOne({ where: { studentId: req.user.id, status: 'Pending' } });
  if (pending) return failure(res, { statusCode: 409, message: 'You already have a pending leave request. Wait for it to be processed or withdraw it before submitting a new one.' });

  await LeaveRequest.create({ studentId: req.user.id, startDate: start, endDate: end, reason });
  return success(res, { statusCode: 201, message: 'Leave requested', data: {} });
});

const requestComplaint = asyncHandler(async (req, res) => {
  await Complaint.create({ studentId: req.user.id, category: req.body.category, description: req.body.desc });
  return success(res, { statusCode: 201, message: 'Complaint raised', data: {} });
});

const payFee = asyncHandler(async (req, res) => {
  // IDOR protection: fetch fee and confirm it belongs to the authenticated student
  const fee = await Fee.findByPk(req.params.fid);
  if (!fee || fee.studentId !== req.user.id) return failure(res, { statusCode: 400, message: 'Invalid fee' });
  if (fee.status === 'Paid') return failure(res, { statusCode: 400, message: 'This fee has already been paid.' });
  await fee.update({ status: 'Paid' });
  return success(res, { message: 'Paid successfully', data: {} });
});

const skipMeal = asyncHandler(async (req, res) => {
  const { date, meal_type: mealType } = req.body;

  // Application-level duplicate check (DB unique constraint is the final guard)
  const existing = await MealSkip.findOne({ where: { studentId: req.user.id, date } });
  if (existing) {
    return failure(res, { statusCode: 409, message: `You have already recorded a meal skip for ${date}. Only one skip record is allowed per day.` });
  }

  // Prevent skipping meals for dates in the future beyond today (optional policy: only allow today or past dates)
  const today = localDateString();
  if (date > today) {
    return failure(res, { statusCode: 422, message: 'You cannot record a meal skip for a future date.' });
  }

  try {
    await MealSkip.create({ studentId: req.user.id, date, mealType });
  } catch (err) {
    // Handle race condition where two simultaneous requests pass the findOne check
    if (err.name === 'SequelizeUniqueConstraintError') {
      return failure(res, { statusCode: 409, message: `A meal skip for ${date} was already recorded.` });
    }
    throw err;
  }

  return success(res, { statusCode: 201, message: 'Meal skip recorded. Your next bill will be adjusted.', data: {} });
});

const requestSpecialMeal = asyncHandler(async (req, res) => {
  await SpecialMealRequest.create({ studentId: req.user.id, date: req.body.date, description: req.body.desc });
  return success(res, { statusCode: 201, message: 'Special meal requested', data: {} });
});

const submitFeedback = asyncHandler(async (req, res) => {
  await FoodFeedback.create({ studentId: req.user.id, date: localDateString(), rating: Number(req.body.rating), comments: req.body.comments });
  return success(res, { statusCode: 201, message: 'Feedback submitted. Thank you!', data: {} });
});

const requestExit = asyncHandler(async (req, res) => {
  const pending = await ExitRequest.findOne({ where: { studentId: req.user.id, status: 'Pending' } });
  if (pending) return failure(res, { statusCode: 400, message: 'Exit request already pending' });
  await ExitRequest.create({ studentId: req.user.id, reason: 'Profile Deletion / Leaving Hostel', requestDate: localDateString() });
  return success(res, { statusCode: 201, message: 'Profile deletion request sent to Warden for approval.', data: {} });
});

module.exports = { data, requestRoom, requestLeave, requestComplaint, payFee, skipMeal, requestSpecialMeal, submitFeedback, requestExit };
