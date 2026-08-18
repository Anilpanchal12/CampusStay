const express = require('express');
const controller = require('../controllers/roomController');
const { validate } = require('../middleware/validationMiddleware');
const validators = require('../validators/wardenValidators');

const router = express.Router();
router.post('/allocate-room', validators.allocateRoom, validate, controller.allocate);
router.post('/action/room/:itemId', validators.itemAction('itemId'), validate, controller.action);

module.exports = router;
