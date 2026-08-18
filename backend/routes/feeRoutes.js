const express = require('express');
const controller = require('../controllers/feeController');
const { validate } = require('../middleware/validationMiddleware');
const validators = require('../validators/wardenValidators');

const router = express.Router();
router.post('/generate-fee', validators.fee, validate, controller.generate);
router.post('/auto-generate-fees', validators.autoGenerateFees, validate, controller.autoGenerate);

module.exports = router;
