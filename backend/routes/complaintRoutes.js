const express = require('express');
const controller = require('../controllers/complaintController');
const { validate } = require('../middleware/validationMiddleware');
const validators = require('../validators/wardenValidators');

const router = express.Router();
router.post('/action/complaint/:itemId', validators.itemAction('itemId'), validate, controller.action);

module.exports = router;
