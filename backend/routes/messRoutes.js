const express = require('express');
const controller = require('../controllers/messController');
const { validate } = require('../middleware/validationMiddleware');
const validators = require('../validators/wardenValidators');

const router = express.Router();
router.post('/mess/update-menu', validators.menu, validate, controller.updateMenu);
router.post('/action/special_meal/:itemId', validators.itemAction('itemId'), validate, controller.specialMealAction);

module.exports = router;
