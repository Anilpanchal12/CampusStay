const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { updateSetting } = require('../services/settingsService');

const updateNotes = asyncHandler(async (req, res) => {
  await updateSetting('general_notes', req.body.general_notes || '');
  return success(res, { message: 'General notes broadcasted successfully!', data: {} });
});

const updateRules = asyncHandler(async (req, res) => {
  await updateSetting('hostel_rules', req.body.hostel_rules || '');
  return success(res, { message: 'Hostel rules updated successfully!', data: {} });
});

module.exports = { updateNotes, updateRules };
