const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { allocateRoom, performWardenAction } = require('../services/wardenService');

const allocate = asyncHandler(async (req, res) => {
  await allocateRoom({ requestId: req.body.request_id, bedId: req.body.bed_id });
  return success(res, { message: 'Bed allocated successfully', data: {} });
});

const action = asyncHandler(async (req, res) => {
  await performWardenAction('room', Number(req.params.itemId), req.body.action);
  return success(res, { message: 'Updated successfully', data: {} });
});

module.exports = { allocate, action };
