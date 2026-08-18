/**
 * Hostel Management System — Comprehensive Test Suite
 *
 * Tests cover:
 * - Authentication (login, session, logout)
 * - Meal skip duplicate prevention (P0 bug regression)
 * - Fee generation with correct month and room-type pricing (P0 bug regression)
 * - Room allocation with status, gender, and duplicate checks (P1 bug regression)
 * - Leave request duplicate and duration validation (P1 bug regression)
 * - Room request duplicate prevention (P1 bug regression)
 * - IDOR protection on pay-fee
 * - Input validation edge cases
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const request = require('supertest');
const app = require('../app');
const { sequelize } = require('../config/database');
const { seedHostelData } = require('../services/seedService');
const { User, Bed, Room, MealSkip, Fee, RoomRequest, LeaveRequest } = require('../models');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
let wardenAgent;
let studentAgent;
let studentId;   // Anil's DB id
let student2Id;  // Vishv's DB id

async function loginAs(agent, email, password) {
  const res = await agent.post('/api/login').send({ email, password });
  expect(res.status).toBe(200);
  return res;
}

// ---------------------------------------------------------------------------
// Setup & Teardown
// ---------------------------------------------------------------------------
beforeAll(async () => {
  await sequelize.authenticate();
  await seedHostelData();
  wardenAgent = request.agent(app);
  studentAgent = request.agent(app);
  await loginAs(wardenAgent, 'warden@hostel.com', 'warden123A');
  await loginAs(studentAgent, 'anil@gmail.com', 'Anil23CE06');

  // Get Anil's student ID (email in DB is 'Anil@gmail.com' - use LOWER() for case-insensitive lookup)
  const user = await User.findOne({ where: sequelize.where(sequelize.fn('LOWER', sequelize.col('email')), 'anil@gmail.com') });
  studentId = user.id;

  const user2 = await User.findOne({ where: sequelize.where(sequelize.fn('LOWER', sequelize.col('email')), 'vishv@gmail.com') });
  student2Id = user2?.id;

  // Global cleanup: remove any pending test-created requests that might linger from previous runs
  await RoomRequest.destroy({ where: { studentId, status: 'Pending' } });
  await LeaveRequest.destroy({ where: { studentId, status: 'Pending' } });
  // Clean test data from old test months
  await Fee.destroy({ where: { month: ['2017-06', '2016-01', '2016-02'] } });
  if (student2Id) await Fee.destroy({ where: { studentId: student2Id, month: ['2016-01'] } });
});

afterAll(async () => {
  await sequelize.close();
});

// ---------------------------------------------------------------------------
// 1. Authentication Tests
// ---------------------------------------------------------------------------
describe('Authentication', () => {
  test('Login with correct credentials returns 200', async () => {
    const agent = request.agent(app);
    const res = await agent.post('/api/login').send({ email: 'warden@hostel.com', password: 'warden123A' });
    expect(res.status).toBe(200);
    expect(res.body.data).toBeDefined();
  });

  test('Login with wrong password returns 401', async () => {
    const agent = request.agent(app);
    const res = await agent.post('/api/login').send({ email: 'warden@hostel.com', password: 'wrong_password' });
    expect(res.status).toBe(401);
  });

  test('Login with unknown email returns 401', async () => {
    const agent = request.agent(app);
    const res = await agent.post('/api/login').send({ email: 'nobody@example.com', password: 'whatever' });
    expect(res.status).toBe(401);
  });

  test('Unauthenticated access to student data returns 401', async () => {
    const res = await request(app).get('/api/student/data');
    expect(res.status).toBe(401);
  });

  test('Warden cannot access student-only routes', async () => {
    const res = await wardenAgent.get('/api/student/data');
    expect(res.status).toBe(403);
  });

  test('Student cannot access warden-only routes', async () => {
    const res = await studentAgent.get('/api/warden/data');
    expect(res.status).toBe(403);
  });
});

// ---------------------------------------------------------------------------
// 2. Meal Skip Tests (P0 bug regression)
// ---------------------------------------------------------------------------
describe('Meal Skip', () => {
  const TEST_DATE = '2018-01-15'; // Far past date unlikely to conflict with real data

  afterEach(async () => {
    await MealSkip.destroy({ where: { studentId, date: TEST_DATE } });
  });

  test('Student can record a valid meal skip', async () => {
    const res = await studentAgent.post('/api/student/mess/skip').send({ date: TEST_DATE, meal_type: 'Breakfast' });
    expect(res.status).toBe(201);
  });

  test('Student cannot record a duplicate meal skip for the same date', async () => {
    await studentAgent.post('/api/student/mess/skip').send({ date: TEST_DATE, meal_type: 'Breakfast' });
    const res = await studentAgent.post('/api/student/mess/skip').send({ date: TEST_DATE, meal_type: 'Lunch' });
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already recorded/i);
  });

  test('Student cannot skip meals for a future date', async () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 2);
    const futureDateStr = futureDate.toISOString().slice(0, 10);
    const res = await studentAgent.post('/api/student/mess/skip').send({ date: futureDateStr, meal_type: 'Breakfast' });
    expect(res.status).toBe(422);
  });

  test('Meal skip with missing date returns 400 (validation)', async () => {
    const res = await studentAgent.post('/api/student/mess/skip').send({ meal_type: 'Breakfast' });
    expect(res.status).toBe(400);
  });

  test('Meal skip with invalid date format returns 400 (validation)', async () => {
    const res = await studentAgent.post('/api/student/mess/skip').send({ date: 'not-a-date', meal_type: 'Breakfast' });
    expect(res.status).toBe(400);
  });
});

// ---------------------------------------------------------------------------
// 3. Leave Request Tests (P1 bug regression)
// ---------------------------------------------------------------------------
describe('Leave Requests', () => {
  afterEach(async () => {
    await LeaveRequest.destroy({ where: { studentId, status: 'Pending' } });
  });

  test('Student can submit a valid leave request', async () => {
    const res = await studentAgent.post('/api/student/leave').send({
      start: '2018-02-01',
      end: '2018-02-07',
      reason: 'Family function'
    });
    expect(res.status).toBe(201);
  });

  test('Leave request cannot exceed 30 days — returns 400 (validation)', async () => {
    const res = await studentAgent.post('/api/student/leave').send({
      start: '2018-03-01',
      end: '2018-04-15', // 46 days
      reason: 'Very long leave'
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/30 days/i);
  });

  test('Leave request with end before start returns 400 (validation)', async () => {
    const res = await studentAgent.post('/api/student/leave').send({
      start: '2018-05-10',
      end: '2018-05-05',
      reason: 'Invalid dates'
    });
    expect(res.status).toBe(400);
  });

  test('Student cannot have two pending leave requests simultaneously', async () => {
    await studentAgent.post('/api/student/leave').send({ start: '2018-06-01', end: '2018-06-05', reason: 'First' });
    const res = await studentAgent.post('/api/student/leave').send({ start: '2018-06-10', end: '2018-06-12', reason: 'Second' });
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/pending leave request/i);
  });

  test('Single-day leave (same day) is valid', async () => {
    const res = await studentAgent.post('/api/student/leave').send({
      start: '2018-07-01',
      end: '2018-07-01',
      reason: 'Day trip'
    });
    expect(res.status).toBe(201);
  });

  test('Exactly 30-day leave is valid', async () => {
    const res = await studentAgent.post('/api/student/leave').send({
      start: '2018-08-01',
      end: '2018-08-30',
      reason: 'Summer break'
    });
    expect(res.status).toBe(201);
  });
});

// ---------------------------------------------------------------------------
// 4. Room Request Tests (P1 bug regression)
// ---------------------------------------------------------------------------
describe('Room Requests', () => {
  beforeEach(async () => {
    // Clear all pending room requests for Anil before each test
    await RoomRequest.destroy({ where: { studentId, status: 'Pending' } });
  });

  afterEach(async () => {
    await RoomRequest.destroy({ where: { studentId, status: 'Pending' } });
  });

  test('Student can submit a room request', async () => {
    const res = await studentAgent.post('/api/student/request-room').send({
      pref_room_type: 'Double Sharing',
      reason: 'Need more space'
    });
    expect(res.status).toBe(201);
  });

  test('Student cannot submit two pending room requests', async () => {
    // Submit first
    const first = await studentAgent.post('/api/student/request-room').send({ pref_room_type: 'Single Room', reason: 'First' });
    expect(first.status).toBe(201);
    // Try second — should be blocked
    const res = await studentAgent.post('/api/student/request-room').send({ pref_room_type: 'Double Sharing', reason: 'Second' });
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/pending room request/i);
  });
});

// ---------------------------------------------------------------------------
// 5. Room Allocation Tests (P1 bug regression)
// ---------------------------------------------------------------------------
describe('Room Allocation', () => {
  test('Warden cannot allocate a non-pending (already Approved) request', async () => {
    const approvedRequest = await RoomRequest.findOne({ where: { status: 'Approved' } });
    if (!approvedRequest) { console.log('Skipping: no approved request found'); return; }
    const vacantBed = await Bed.findOne({ where: { status: 'Vacant' } });
    if (!vacantBed) { console.log('Skipping: no vacant bed found'); return; }
    const res = await wardenAgent.post('/api/warden/allocate-room').send({
      request_id: approvedRequest.id,
      bed_id: vacantBed.id
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/already "Approved"/i);
  });

  test('Warden cannot allocate a female student to a Boys block bed', async () => {
    const homy = await User.findOne({ where: sequelize.where(sequelize.fn('LOWER', sequelize.col('email')), 'homy@gmail.com') });
    if (!homy) { console.log('Skipping: Homy not found'); return; }
    const boysBed = await Bed.findOne({
      where: { status: 'Vacant' },
      include: [{ model: Room, as: 'room', where: { block: 'Block A (Boys)' } }]
    });
    if (!boysBed) { console.log('Skipping: no vacant Boys block bed found'); return; }
    const req = await RoomRequest.create({ studentId: homy.id, reqType: 'Room Change', prefRoomType: 'Single Room', reason: 'Test', status: 'Pending' });
    const res = await wardenAgent.post('/api/warden/allocate-room').send({ request_id: req.id, bed_id: boysBed.id });
    await req.destroy();
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/gender mismatch/i);
  });

  test('Warden cannot allocate a male student to a Girls block bed', async () => {
    const anil = await User.findOne({ where: sequelize.where(sequelize.fn('LOWER', sequelize.col('email')), 'anil@gmail.com') });
    if (!anil) { console.log('Skipping: Anil not found'); return; }
    const girlsBed = await Bed.findOne({
      where: { status: 'Vacant' },
      include: [{ model: Room, as: 'room', where: { block: 'Block C (Girls)' } }]
    });
    if (!girlsBed) { console.log('Skipping: no vacant Girls block bed found'); return; }
    const req = await RoomRequest.create({ studentId: anil.id, reqType: 'Room Change', prefRoomType: 'Single Room', reason: 'Test', status: 'Pending' });
    const res = await wardenAgent.post('/api/warden/allocate-room').send({ request_id: req.id, bed_id: girlsBed.id });
    await req.destroy();
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/gender mismatch/i);
  });
});

// ---------------------------------------------------------------------------
// 6. Fee Generation Tests (P0 bug regression)
// ---------------------------------------------------------------------------
describe('Fee Generation', () => {
  const TEST_MONTH = '2017-06'; // Far past month unlikely to have real data

  afterEach(async () => {
    await Fee.destroy({ where: { month: TEST_MONTH } });
    await MealSkip.destroy({ where: { date: { [require('sequelize').Op.like]: `${TEST_MONTH}%` }, studentId } });
  });

  test('Auto-generate fees for a specified month', async () => {
    const res = await wardenAgent.post('/api/warden/auto-generate-fees').send({ month: TEST_MONTH });
    expect(res.status).toBe(200);
    expect(res.body.data.month).toBe(TEST_MONTH);
    expect(typeof res.body.data.generated).toBe('number');
  });

  test('Running auto-generate twice produces no duplicates', async () => {
    await wardenAgent.post('/api/warden/auto-generate-fees').send({ month: TEST_MONTH });
    const res = await wardenAgent.post('/api/warden/auto-generate-fees').send({ month: TEST_MONTH });
    expect(res.status).toBe(200);
    expect(res.body.data.generated).toBe(0); // Nothing new created
  });

  test('Fees use room-type based pricing (Single Room = 3500, Double = 2500, Triple = 2000)', async () => {
    await wardenAgent.post('/api/warden/auto-generate-fees').send({ month: TEST_MONTH });
    // Aryan is in Bed 1, Room 1 = Single Room — rent should be 3500
    const aryan = await User.findOne({ where: sequelize.where(sequelize.fn('LOWER', sequelize.col('email')), 'aryan@gmail.com') });
    if (!aryan) { console.log('Skipping pricing test: Aryan not found'); return; }
    const rentFee = await Fee.findOne({ where: { studentId: aryan.id, feeType: 'Room Rent', month: TEST_MONTH } });
    expect(rentFee).not.toBeNull();
    expect(Number(rentFee.amount)).toBe(3500);
  });

  test('Invalid month format returns 400 (validation)', async () => {
    const res = await wardenAgent.post('/api/warden/auto-generate-fees').send({ month: 'not-a-month' });
    expect(res.status).toBe(400);
  });

  test('Mess fee deducts correctly for meal skips in billing month', async () => {
    // Create 2 single-meal skips for Anil in the test month
    await MealSkip.create({ studentId, date: `${TEST_MONTH}-05`, mealType: 'Breakfast', status: 'Recorded' });
    await MealSkip.create({ studentId, date: `${TEST_MONTH}-10`, mealType: 'Lunch', status: 'Recorded' });
    await wardenAgent.post('/api/warden/auto-generate-fees').send({ month: TEST_MONTH });
    const messFee = await Fee.findOne({ where: { studentId, feeType: 'Mess Fee', month: TEST_MONTH } });
    expect(messFee).not.toBeNull();
    // 2500 - (50 + 50) = 2400
    expect(Number(messFee.amount)).toBe(2400);
  });

  test('Mess fee cannot go below zero even with excessive skips', async () => {
    // Create 20 "All meals" skips — far exceeds the base mess fee of 2500
    for (let d = 1; d <= 20; d++) {
      const date = `${TEST_MONTH}-${String(d).padStart(2, '0')}`;
      try {
        await MealSkip.create({ studentId, date, mealType: 'All', status: 'Recorded' });
      } catch (e) { /* skip if date already exists */ }
    }
    await wardenAgent.post('/api/warden/auto-generate-fees').send({ month: TEST_MONTH });
    const messFee = await Fee.findOne({ where: { studentId, feeType: 'Mess Fee', month: TEST_MONTH } });
    expect(messFee).not.toBeNull();
    expect(Number(messFee.amount)).toBeGreaterThanOrEqual(0);
  });
});

// ---------------------------------------------------------------------------
// 7. IDOR Protection Tests
// ---------------------------------------------------------------------------
describe('IDOR Protection', () => {
  test("Student cannot pay another student's fee", async () => {
    if (!student2Id) { console.log('Skipping IDOR test: student2 not found'); return; }
    const fee = await Fee.create({ studentId: student2Id, feeType: 'Penalty', amount: 100, month: '2016-01', status: 'Pending' });
    const res = await studentAgent.post(`/api/student/pay-fee/${fee.id}`);
    await fee.destroy();
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/invalid fee/i);
  });

  test('Student can pay their own fee', async () => {
    const fee = await Fee.create({ studentId, feeType: 'Penalty', amount: 50, month: '2016-02', status: 'Pending' });
    const res = await studentAgent.post(`/api/student/pay-fee/${fee.id}`);
    await fee.destroy();
    expect(res.status).toBe(200);
  });
});

// ---------------------------------------------------------------------------
// 8. Input Validation Edge Cases
// ---------------------------------------------------------------------------
describe('Input Validation', () => {
  beforeEach(async () => {
    await RoomRequest.destroy({ where: { studentId, status: 'Pending' } });
  });

  test('Room request with empty pref_room_type returns 400 (validation)', async () => {
    const res = await studentAgent.post('/api/student/request-room').send({ pref_room_type: '', reason: 'test' });
    expect(res.status).toBe(400);
  });

  test('Complaint with empty category returns 400 (validation)', async () => {
    const res = await studentAgent.post('/api/student/complaint').send({ category: '', desc: 'Something broken' });
    expect(res.status).toBe(400);
  });

  test('Feedback with rating out of range returns 400 (validation)', async () => {
    const res = await studentAgent.post('/api/student/mess/feedback').send({ rating: 6, comments: 'Great!' });
    expect(res.status).toBe(400);
  });

  test('Pay fee with non-integer ID returns 400 (validation)', async () => {
    const res = await studentAgent.post('/api/student/pay-fee/abc');
    expect(res.status).toBe(400);
  });

  test('Auto-generate fees with invalid month format returns 400 (validation)', async () => {
    const res = await wardenAgent.post('/api/warden/auto-generate-fees').send({ month: '2026/08' });
    expect(res.status).toBe(400);
  });

  test('Leave request with missing reason returns 400 (validation)', async () => {
    const res = await studentAgent.post('/api/student/leave').send({ start: '2018-01-01', end: '2018-01-05' });
    expect(res.status).toBe(400);
  });
});
