const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { performWardenAction } = require('../services/wardenService');

const action = asyncHandler(async (req, res) => {
  await performWardenAction('complaint', Number(req.params.itemId), req.body.action);
  return success(res, { message: 'Updated successfully', data: {} });
});

module.exports = { action };
