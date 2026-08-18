const { Op } = require('sequelize');
const {
  User, SystemSettings, Room, Bed, RoomRequest, LeaveRequest, Fee, Complaint,
  MessMenu, MealSkip, SpecialMealRequest
} = require('../models');
const { localDateString } = require('./dateService');

async function settingsForStudent() {
  const settings = await SystemSettings.findAll({ where: { settingKey: { [Op.in]: ['general_notes', 'hostel_rules'] } } });
  const byKey = Object.fromEntries(settings.map((setting) => [setting.settingKey, setting.settingValue]));
  return {
    general_notes: byKey.general_notes || 'No new announcements at this time.',
    hostel_rules: byKey.hostel_rules || 'Standard hostel rules apply.'
  };
}

async function getStudentDashboard(user) {
  const today = localDateString();
  const [currentBed, warden, settings, roomRequests, leaves, fees, complaints, messMenu, mealSkips, specialMeals, approvedSpecials] = await Promise.all([
    Bed.findOne({ where: { studentId: user.id }, include: [{ model: Room, as: 'room' }] }),
    User.findOne({ where: { role: 'warden' } }),
    settingsForStudent(),
    RoomRequest.findAll({ where: { studentId: user.id }, order: [['id', 'ASC']] }),
    LeaveRequest.findAll({ where: { studentId: user.id }, order: [['id', 'ASC']] }),
    Fee.findAll({ where: { studentId: user.id }, order: [['id', 'ASC']] }),
    Complaint.findAll({ where: { studentId: user.id }, order: [['id', 'ASC']] }),
    MessMenu.findAll({ order: [['id', 'ASC']] }),
    MealSkip.findAll({ where: { studentId: user.id }, order: [['id', 'ASC']] }),
    SpecialMealRequest.findAll({ where: { studentId: user.id }, order: [['id', 'ASC']] }),
    SpecialMealRequest.findAll({
      where: { status: 'Approved', date: { [Op.gte]: today } },
      include: [{ model: User, as: 'student', attributes: ['name'] }],
      order: [['id', 'ASC']]
    })
  ]);

  const roomInfo = currentBed
    ? `${currentBed.room.block}, Floor ${currentBed.room.floor}, Room ${currentBed.room.roomNumber} (Bed ${currentBed.bedLabel})`
    : 'Not Assigned';

  return {
    profile: { name: user.name, roll_no: user.studentIdNum, gender: user.gender, room: roomInfo, has_bed: Boolean(currentBed), email: user.email },
    warden_info: { name: warden?.name || 'Not Assigned', email: warden?.email || 'N/A', phone: warden?.phone || 'N/A' },
    settings,
    room_requests: roomRequests.map((request) => ({ id: request.id, req_type: request.reqType, pref: request.prefRoomType, reason: request.reason, status: request.status })),
    leaves: leaves.map((leave) => ({ id: leave.id, dates: `${leave.startDate} to ${leave.endDate}`, reason: leave.reason, status: leave.status })),
    fees: fees.map((fee) => ({ id: fee.id, type: fee.feeType, amount: Number(fee.amount), month: fee.month, status: fee.status })),
    complaints: complaints.map((complaint) => ({ id: complaint.id, category: complaint.category, desc: complaint.description, status: complaint.status })),
    mess_menu: messMenu.map((menu) => ({ day: menu.day, breakfast: menu.breakfast, lunch: menu.lunch, dinner: menu.dinner })),
    meal_skips: mealSkips.map((skip) => ({ id: skip.id, date: skip.date, meal: skip.mealType, status: skip.status })),
    special_meals: specialMeals.map((meal) => ({ id: meal.id, date: meal.date, desc: meal.description, status: meal.status })),
    global_special_meals: approvedSpecials.map((meal) => ({ date: meal.date, desc: meal.description, student_name: meal.student?.name || 'Unknown' }))
  };
}

module.exports = { getStudentDashboard };
