const express = require('express');
const controller = require('../controllers/leaveController');
const { validate } = require('../middleware/validationMiddleware');
const validators = require('../validators/wardenValidators');

const router = express.Router();
router.post('/action/leave/:itemId', validators.itemAction('itemId'), validate, controller.action);

module.exports = router;
