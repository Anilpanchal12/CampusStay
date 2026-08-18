const { Op } = require('sequelize');
const { sequelize } = require('../config/database');
const {
  User, Room, Bed, RoomRequest, LeaveRequest, Fee, Complaint, MessMenu,
  MealSkip, SpecialMealRequest, FoodFeedback, ExitRequest
} = require('../models');
const { localDateString, datesBetween } = require('./dateService');
const { getWardenSettings } = require('./settingsService');
const AppError = require('../utils/AppError');

// ---------------------------------------------------------------------------
// Room-type based rent pricing. These are the authoritative base prices.
// Wardens can always override by using the manual fee generator.
// ---------------------------------------------------------------------------
const ROOM_RENT = {
  'Single Room': 3500,
  'Double Sharing': 2500,
  'Triple Sharing': 2000
};
const DEFAULT_RENT = 2500; // fallback if room_type is unrecognised
const MESS_FEE_BASE = 2500;
const MEAL_SKIP_DEDUCTION_SINGLE = 50;   // Breakfast, Lunch, or Dinner
const MEAL_SKIP_DEDUCTION_ALL = 150;     // 'All' meals

// ---------------------------------------------------------------------------
// Gender compatibility — derived from block naming convention in seed data
// Block A (Boys), Block B (Boys) → Male
// Block C (Girls) → Female
// ---------------------------------------------------------------------------
function isGenderCompatible(studentGender, block) {
  if (!studentGender || !block) return true; // unknown — allow (warden's responsibility)
  const blockLower = block.toLowerCase();
  if (blockLower.includes('(boys)') || blockLower.includes('boys')) {
    return studentGender.toLowerCase() === 'male';
  }
  if (blockLower.includes('(girls)') || blockLower.includes('girls')) {
    return studentGender.toLowerCase() === 'female';
  }
  return true; // mixed or unknown block — allow
}

const withStudent = [{ model: User, as: 'student', attributes: ['id', 'name', 'gender', 'studentIdNum'] }];
const withRoom = [{ model: Room, as: 'room' }];

function studentName(record) {
  return record.student?.name || 'Unknown';
}

// ---------------------------------------------------------------------------
// Warden Dashboard — summary stats only via aggregation
// Large data-table queries remain but are now clearly separated from stats.
// Future refactor: move table queries to dedicated paginated endpoints.
// ---------------------------------------------------------------------------
async function getWardenDashboard(warden) {
  const today = localDateString();
  const [
    totalBeds, occupiedBeds, totalStudents, settings,
    pendingRoomRequests, pendingLeaves, openComplaints,
    vacantBeds, occupiedBedRows, messMenu,
    todaySkips, specialMeals, exitRequests, activeLeaves,
    fees, allRoomRequests, allLeaves, allComplaints,
    allBeds, students, allSkips, feedbacks
  ] = await Promise.all([
    // Aggregated stats — lightweight
    Bed.count(),
    Bed.count({ where: { status: 'Occupied' } }),
    User.count({ where: { role: 'student' } }),
    getWardenSettings(),
    // Pending action queues — bounded by business workflow (few Pending items at a time)
    RoomRequest.findAll({ where: { status: 'Pending' }, include: withStudent, order: [['id', 'ASC']] }),
    LeaveRequest.findAll({ where: { status: 'Pending' }, include: withStudent, order: [['id', 'ASC']] }),
    Complaint.findAll({ where: { status: 'Open' }, include: withStudent, order: [['id', 'ASC']] }),
    // Bed allocation — needed for the allocation UI (bounded by hostel size)
    Bed.findAll({ where: { status: 'Vacant' }, include: withRoom, order: [['id', 'ASC']] }),
    Bed.findAll({ where: { status: 'Occupied' }, include: [...withRoom, ...withStudent], order: [['id', 'ASC']] }),
    // Mess menu — exactly 7 rows, always safe
    MessMenu.findAll({ order: [['id', 'ASC']] }),
    // Today skips — bounded to one day
    MealSkip.findAll({ where: { date: today }, include: withStudent, order: [['id', 'ASC']] }),
    // Special meals pending — bounded action queue
    SpecialMealRequest.findAll({ where: { status: 'Pending' }, include: withStudent, order: [['id', 'ASC']] }),
    // Exit requests pending — bounded action queue
    ExitRequest.findAll({ where: { status: 'Pending' }, include: withStudent, order: [['id', 'ASC']] }),
    // Active leaves for presence calculation — bounded by hostel size
    LeaveRequest.findAll({ where: { status: 'Approved', startDate: { [Op.lte]: today }, endDate: { [Op.gte]: today } } }),
    // Full history tables — bounded by LIMIT for performance
    Fee.findAll({ include: withStudent, order: [['id', 'DESC']], limit: 200 }),
    RoomRequest.findAll({ include: withStudent, order: [['id', 'DESC']], limit: 200 }),
    LeaveRequest.findAll({ include: withStudent, order: [['id', 'DESC']], limit: 200 }),
    Complaint.findAll({ include: withStudent, order: [['id', 'DESC']], limit: 200 }),
    Bed.findAll({ include: [...withRoom, ...withStudent], order: [['id', 'ASC']] }),
    User.findAll({ where: { role: 'student' }, order: [['id', 'ASC']] }),
    MealSkip.findAll({ include: withStudent, order: [['id', 'DESC']], limit: 200 }),
    FoodFeedback.findAll({ include: withStudent, order: [['id', 'DESC']], limit: 100 })
  ]);

  const absentStudentIds = new Set(activeLeaves.map((leave) => leave.studentId));
  const requestData = (request) => ({ id: request.id, student: studentName(request), gender: request.student?.gender, req_type: request.reqType, pref: request.prefRoomType, reason: request.reason, status: request.status, created_at: request.createdAt, updated_at: request.updatedAt });
  const leaveData = (leave) => ({ id: leave.id, student: studentName(leave), dates: `${leave.startDate} to ${leave.endDate}`, reason: leave.reason, status: leave.status, created_at: leave.createdAt, updated_at: leave.updatedAt });
  const complaintData = (complaint) => ({ id: complaint.id, student: studentName(complaint), category: complaint.category, desc: complaint.description, status: complaint.status, created_at: complaint.createdAt, updated_at: complaint.updatedAt });

  return {
    presence: occupiedBedRows.map((bed) => ({ student: studentName(bed), student_id_num: bed.student?.studentIdNum, room: `${bed.room.block} - Rm ${bed.room.roomNumber}`, status: absentStudentIds.has(bed.studentId) ? 'On Leave' : 'Present' })),
    profile: { name: warden.name, email: warden.email, phone: warden.phone || '' },
    stats: { total: totalBeds, occupied: occupiedBeds, vacant: totalBeds - occupiedBeds, total_students: totalStudents },
    vacant_beds: vacantBeds.map((bed) => ({ id: bed.id, label: `[${bed.room.block} - Flr ${bed.room.floor}] Rm ${bed.room.roomNumber} - Bed ${bed.bedLabel} (${bed.room.roomType})` })),
    settings,
    room_requests: pendingRoomRequests.map(requestData),
    leaves: pendingLeaves.map(leaveData),
    complaints: openComplaints.map(complaintData),
    fees: fees.map((fee) => ({ id: fee.id, student: studentName(fee), type: fee.feeType, amount: Number(fee.amount), month: fee.month, status: fee.status, created_at: fee.createdAt, updated_at: fee.updatedAt })),
    all_room_requests: allRoomRequests.map(requestData),
    all_leaves: allLeaves.map(leaveData),
    all_complaints: allComplaints.map(complaintData),
    all_beds: allBeds.map((bed) => ({ id: bed.id, room: `${bed.room.block} - Flr ${bed.room.floor} Rm ${bed.room.roomNumber}`, bed: bed.bedLabel, status: bed.status, student: bed.student ? bed.student.name : 'None' })),
    students: students.map((student) => ({
      id: student.id, name: student.name, gender: student.gender, roll_no: student.studentIdNum,
      course: student.course || '-', phone: student.phone || '-', guardian_name: student.guardianName || '-',
      guardian_phone: student.guardianPhone || '-', join_date: student.joinDate || '-', is_active: student.isActive
    })),
    mess_menu: messMenu.map((menu) => ({ id: menu.id, day: menu.day, breakfast: menu.breakfast, lunch: menu.lunch, dinner: menu.dinner })),
    today_skips: todaySkips.map((skip) => ({ student: studentName(skip), date: skip.date, meal: skip.mealType })),
    all_skips: allSkips.map((skip) => ({ student: studentName(skip), date: skip.date, meal: skip.mealType })),
    special_meals: specialMeals.map((meal) => ({ id: meal.id, student: studentName(meal), date: meal.date, desc: meal.description, status: meal.status })),
    feedbacks: feedbacks.map((feedback) => ({ student: studentName(feedback), date: feedback.date, rating: feedback.rating, comments: feedback.comments })),
    exit_requests: exitRequests.map((request) => ({ id: request.id, student_id: request.studentId, student: request.student?.name || 'Deleted', date: request.requestDate, status: request.status, created_at: request.createdAt, updated_at: request.updatedAt }))
  };
}

// ---------------------------------------------------------------------------
// Room Allocation — with request status check, gender validation,
// duplicate allocation guard, and row-level locking for concurrency.
// ---------------------------------------------------------------------------
async function allocateRoom({ requestId, bedId }) {
  return sequelize.transaction(async (transaction) => {
    // Lock the core rows for update. Separate fetches to avoid FOR UPDATE + LEFT JOIN PostgreSQL error.
    const [request, bed] = await Promise.all([
      RoomRequest.findByPk(requestId, { transaction, lock: transaction.LOCK.UPDATE }),
      Bed.findByPk(bedId, { transaction, lock: transaction.LOCK.UPDATE })
    ]);
    // Load room info for the bed separately (no lock needed since we only read it)
    const bedWithRoom = await Bed.findByPk(bedId, { include: withRoom, transaction });

    if (!request) throw new AppError('Room request not found', 404);
    if (!bed) throw new AppError('Bed not found', 404);

    // Only Pending requests can be allocated
    if (request.status !== 'Pending') {
      throw new AppError(`Cannot process this request — it is already "${request.status}". Only Pending requests can be allocated.`, 400);
    }

    // Bed must still be vacant inside the transaction
    if (bed.status !== 'Vacant') {
      throw new AppError('This bed is already occupied. Please select a different vacant bed.', 400);
    }

    // Load the student to verify gender compatibility
    const student = await User.findByPk(request.studentId, { transaction });
    if (!student || student.role !== 'student') {
      throw new AppError('Student not found or invalid', 404);
    }

    // Gender validation against block naming convention
    if (bedWithRoom?.room && !isGenderCompatible(student.gender, bedWithRoom.room.block)) {
      throw new AppError(
        `Gender mismatch: Student "${student.name}" (${student.gender}) cannot be allocated to "${bedWithRoom.room.block}". ` +
        `Please select a bed in the appropriate block.`,
        400
      );
    }

    // Prevent double-allocation: student should not already have a different active bed
    // (unless this is a room-change request, in which case we vacate the old bed)
    const oldBed = await Bed.findOne({ where: { studentId: request.studentId }, transaction, lock: transaction.LOCK.UPDATE });
    if (oldBed && oldBed.id === bed.id) {
      throw new AppError('This student is already assigned to this bed.', 400);
    }
    if (oldBed) {
      // Room change — free the previous bed
      await oldBed.update({ status: 'Vacant', studentId: null }, { transaction });
    }

    // Allocate bed and approve the request atomically
    await bed.update({ status: 'Occupied', studentId: request.studentId }, { transaction });
    await request.update({ status: 'Approved' }, { transaction });
  });
}

// ---------------------------------------------------------------------------
// Warden Action (leave approval, complaint resolution, etc.)
// Leave approval now generates meal skips idempotently within a transaction.
// ---------------------------------------------------------------------------
async function performWardenAction(actionType, itemId, action) {
  return sequelize.transaction(async (transaction) => {
    const models = { room: RoomRequest, leave: LeaveRequest, complaint: Complaint, special_meal: SpecialMealRequest };
    const Model = models[actionType];
    if (!Model) throw new AppError('Invalid action type', 400);
    const item = await Model.findByPk(itemId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!item) throw new AppError('Request not found', 404);

    // Prevent re-processing already-actioned items
    if (actionType === 'leave' && action === 'Approved' && item.status === 'Approved') {
      throw new AppError('This leave request has already been approved.', 400);
    }

    await item.update({ status: action }, { transaction });

    // Leave approval: auto-generate meal skips for each leave day (idempotent)
    if (actionType === 'leave' && action === 'Approved') {
      const dates = datesBetween(item.startDate, item.endDate);
      for (const date of dates) {
        // findOne + create is idempotent due to unique DB constraint as backup
        const existing = await MealSkip.findOne({ where: { studentId: item.studentId, date }, transaction, lock: transaction.LOCK.UPDATE });
        if (!existing) {
          try {
            await MealSkip.create({ studentId: item.studentId, date, mealType: 'All', status: 'Auto (Leave)' }, { transaction });
          } catch (err) {
            if (err.name === 'SequelizeUniqueConstraintError') continue; // race-safe — skip silently
            throw err;
          }
        }
      }
    }
  });
}

// ---------------------------------------------------------------------------
// Automatic Fee Generation — with correct target month and dynamic pricing
// ---------------------------------------------------------------------------

/**
 * Returns the previous calendar month as YYYY-MM.
 * e.g., if today is November 1, returns '2026-10'
 */
function previousMonth() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed: 0 = January
  if (month === 0) {
    return `${year - 1}-12`;
  }
  return `${year}-${String(month).padStart(2, '0')}`;
}

/**
 * Generates Room Rent and Mess Fee for all active students for a given billing month.
 *
 * @param {string|null} targetMonth - YYYY-MM string. Defaults to previous calendar month.
 * @returns {number} Number of new fee records created.
 */
async function generateAutomaticFees(targetMonth = null) {
  const billingMonth = targetMonth || previousMonth();

  // Validate format
  if (!/^\d{4}-\d{2}$/.test(billingMonth)) {
    throw new AppError('Invalid month format. Expected YYYY-MM.', 400);
  }

  return sequelize.transaction(async (transaction) => {
    // Load all occupied beds with their room type (for rent calculation)
    // Note: LOCK.UPDATE cannot be used with LEFT JOINs in PostgreSQL; individual fee rows are locked below.
    const occupiedBeds = await Bed.findAll({
      where: { status: 'Occupied' },
      include: [{ model: Room, as: 'room', attributes: ['roomType'] }],
      transaction
    });

    let generatedCount = 0;

    for (const bed of occupiedBeds) {
      if (!bed.studentId) continue;

      // ---- Room Rent ----
      const rentExists = await Fee.findOne({
        where: { studentId: bed.studentId, feeType: 'Room Rent', month: billingMonth },
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      if (!rentExists) {
        const roomType = bed.room?.roomType || '';
        const rentAmount = ROOM_RENT[roomType] ?? DEFAULT_RENT;
        try {
          await Fee.create({ studentId: bed.studentId, feeType: 'Room Rent', amount: rentAmount, month: billingMonth }, { transaction });
          generatedCount += 1;
        } catch (err) {
          if (err.name === 'SequelizeUniqueConstraintError') continue; // concurrent run protection
          throw err;
        }
      }

      // ---- Mess Fee ----
      const messExists = await Fee.findOne({
        where: { studentId: bed.studentId, feeType: 'Mess Fee', month: billingMonth },
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      if (!messExists) {
        // Only count meal skips that belong to the billing month
        const skips = await MealSkip.findAll({
          where: {
            studentId: bed.studentId,
            date: { [Op.like]: `${billingMonth}%` }
          },
          transaction
        });
        const deduction = skips.reduce((total, skip) => {
          return total + (skip.mealType === 'All' ? MEAL_SKIP_DEDUCTION_ALL : MEAL_SKIP_DEDUCTION_SINGLE);
        }, 0);
        const messAmount = Math.max(0, MESS_FEE_BASE - deduction);
        try {
          await Fee.create({ studentId: bed.studentId, feeType: 'Mess Fee', amount: messAmount, month: billingMonth }, { transaction });
          generatedCount += 1;
        } catch (err) {
          if (err.name === 'SequelizeUniqueConstraintError') continue;
          throw err;
        }
      }
    }

    return { count: generatedCount, month: billingMonth };
  });
}

async function deactivateStudent(studentId) {
  return sequelize.transaction(async (transaction) => {
    const student = await User.findByPk(studentId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!student || student.role !== 'student') throw new AppError('Student not found', 404);
    const bed = await Bed.findOne({ where: { studentId }, transaction, lock: transaction.LOCK.UPDATE });
    student.isActive = false;
    if (bed) {
      student.previousBedId = bed.id;
      await bed.update({ status: 'Vacant', studentId: null }, { transaction });
    }
    await student.save({ transaction });
  });
}

async function activateStudent(studentId) {
  return sequelize.transaction(async (transaction) => {
    const student = await User.findByPk(studentId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!student || student.role !== 'student') throw new AppError('Student not found', 404);
    student.isActive = true;
    let message = 'Student activated successfully.';
    if (student.previousBedId) {
      const bed = await Bed.findByPk(student.previousBedId, { transaction, lock: transaction.LOCK.UPDATE });
      if (bed?.status === 'Vacant') {
        await bed.update({ status: 'Occupied', studentId: student.id }, { transaction });
        student.previousBedId = null;
        message += ' Their previous bed has been reassigned to them.';
      } else {
        message += ' Note: Their previous bed is no longer vacant. Please allocate a new room manually.';
      }
    }
    await student.save({ transaction });
    return message;
  });
}

async function updateMenu(menuArray) {
  return sequelize.transaction(async (transaction) => {
    for (const item of menuArray) {
      const menu = await MessMenu.findOne({ where: { day: item.day }, transaction, lock: transaction.LOCK.UPDATE });
      if (menu) {
        await menu.update({ breakfast: item.breakfast, lunch: item.lunch, dinner: item.dinner }, { transaction });
      }
    }
  });
}

async function captureStudentExport(student, transaction) {
  const [fees, leaves, complaints] = await Promise.all([
    Fee.findAll({ where: { studentId: student.id }, transaction }),
    LeaveRequest.findAll({ where: { studentId: student.id }, transaction }),
    Complaint.findAll({ where: { studentId: student.id }, transaction })
  ]);
  return {
    profile: { name: student.name, gender: student.gender, roll_no: student.studentIdNum, email: student.email, phone: student.phone },
    fees: fees.map((fee) => ({ type: fee.feeType, amount: Number(fee.amount), month: fee.month, status: fee.status })),
    leaves: leaves.map((leave) => ({ dates: `${leave.startDate} to ${leave.endDate}`, reason: leave.reason })),
    complaints: complaints.map((complaint) => ({ category: complaint.category, desc: complaint.description }))
  };
}

async function deleteStudentWithExport(studentId, exitRequestId = null) {
  return sequelize.transaction(async (transaction) => {
    const student = await User.findByPk(studentId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!student || student.role !== 'student') throw new AppError('Student not found', 404);
    const exportData = await captureStudentExport(student, transaction);
    if (exitRequestId) {
      const request = await ExitRequest.findByPk(exitRequestId, { transaction, lock: transaction.LOCK.UPDATE });
      if (!request || request.status !== 'Pending' || request.studentId !== student.id) throw new AppError('Invalid request', 400);
      await request.update({ status: 'Approved' }, { transaction });
    }
    const bed = await Bed.findOne({ where: { studentId }, transaction, lock: transaction.LOCK.UPDATE });
    if (bed) await bed.update({ status: 'Vacant', studentId: null }, { transaction });
    await Promise.all([
      Fee.destroy({ where: { studentId }, transaction }), LeaveRequest.destroy({ where: { studentId }, transaction }),
      Complaint.destroy({ where: { studentId }, transaction }), MealSkip.destroy({ where: { studentId }, transaction }),
      SpecialMealRequest.destroy({ where: { studentId }, transaction }), FoodFeedback.destroy({ where: { studentId }, transaction }),
      RoomRequest.destroy({ where: { studentId }, transaction }), ExitRequest.destroy({ where: { studentId }, transaction })
    ]);
    await student.destroy({ transaction });
    return exportData;
  });
}

module.exports = {
  getWardenDashboard, allocateRoom, performWardenAction, deactivateStudent,
  activateStudent, generateAutomaticFees, updateMenu, deleteStudentWithExport,
  previousMonth
};
