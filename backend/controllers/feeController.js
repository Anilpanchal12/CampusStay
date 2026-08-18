const { Fee } = require('../models');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { generateAutomaticFees, previousMonth } = require('../services/wardenService');

const generate = asyncHandler(async (req, res) => {
  await Fee.create({ studentId: req.body.student_id, feeType: req.body.type, amount: Number(req.body.amount), month: req.body.month });
  return success(res, { statusCode: 201, message: 'Fee generated', data: {} });
});

const autoGenerate = asyncHandler(async (req, res) => {
  // Allow warden to optionally specify a billing month; defaults to previous calendar month
  const targetMonth = req.body.month || null;
  const result = await generateAutomaticFees(targetMonth);
  const displayMonth = result.month;
  const msg = result.count > 0
    ? `Generated ${result.count} fee record(s) for ${displayMonth}. Mess fees were adjusted based on skipped meals.`
    : `All fees for ${displayMonth} are already generated. No duplicates created.`;
  return success(res, { message: msg, data: { month: displayMonth, generated: result.count } });
});

module.exports = { generate, autoGenerate };
