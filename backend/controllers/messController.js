const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { performWardenAction, updateMenu } = require('../services/wardenService');

const updateMenuController = asyncHandler(async (req, res) => {
  await updateMenu(req.body.menu);
  return success(res, { message: `Menu updated successfully`, data: {} });
});

const specialMealAction = asyncHandler(async (req, res) => {
  await performWardenAction('special_meal', Number(req.params.itemId), req.body.action);
  return success(res, { message: 'Updated successfully', data: {} });
});

module.exports = { updateMenu: updateMenuController, specialMealAction };
