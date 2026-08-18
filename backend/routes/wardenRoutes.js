const express = require('express');
const controller = require('../controllers/wardenController');
const settingsController = require('../controllers/settingsController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const validators = require('../validators/wardenValidators');
const roomRoutes = require('./roomRoutes');
const feeRoutes = require('./feeRoutes');
const complaintRoutes = require('./complaintRoutes');
const messRoutes = require('./messRoutes');
const leaveRoutes = require('./leaveRoutes');
const exitRoutes = require('./exitRoutes');

const router = express.Router();
router.use(authenticate, authorize('warden'));

router.post('/update-profile', validators.updateProfile, validate, controller.updateProfile);
router.post('/update-notes', validators.setting('general_notes'), validate, settingsController.updateNotes);
router.post('/update-rules', validators.setting('hostel_rules'), validate, settingsController.updateRules);
router.get('/data', controller.data);

router.use(roomRoutes);
router.use(feeRoutes);
router.use(complaintRoutes);
router.use(messRoutes);
router.use(leaveRoutes);
router.use(exitRoutes);

router.post('/action/:actType/:itemId', validators.itemAction('itemId'), validate, controller.action);

router.route('/student/:sid')
  .put(validators.updateStudent, validate, controller.manageStudent)
  .delete(validators.studentId, validate, controller.manageStudent);
router.post('/student/:sid/activate', validators.studentId, validate, controller.activate);
router.delete('/delete-student/:sid', validators.studentId, validate, controller.deleteStudent);

module.exports = router;
