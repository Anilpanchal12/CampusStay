const express = require('express');
const controller = require('../controllers/exitController');
const { validate } = require('../middleware/validationMiddleware');
const { positiveId } = require('../validators/commonValidators');

const router = express.Router();
router.post('/approve-exit/:reqId', [positiveId('reqId')], validate, controller.approve);

module.exports = router;
