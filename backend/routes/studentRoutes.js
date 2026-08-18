const express = require('express');
const controller = require('../controllers/studentController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const validators = require('../validators/studentValidators');

const router = express.Router();
router.use(authenticate, authorize('student'));

router.get('/data', controller.data);
router.post('/request-room', validators.requestRoom, validate, controller.requestRoom);
router.post('/leave', validators.leave, validate, controller.requestLeave);
router.post('/complaint', validators.complaint, validate, controller.requestComplaint);
router.post('/pay-fee/:fid', validators.fee, validate, controller.payFee);
router.post('/mess/skip', validators.mealSkip, validate, controller.skipMeal);
router.post('/mess/special', validators.specialMeal, validate, controller.requestSpecialMeal);
router.post('/mess/feedback', validators.feedback, validate, controller.submitFeedback);
router.post('/request-exit', controller.requestExit);

module.exports = router;
