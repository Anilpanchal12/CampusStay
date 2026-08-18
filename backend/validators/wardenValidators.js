const { body, param } = require('express-validator');
const { requiredText, optionalPhone, positiveId, action } = require('./commonValidators');
const { strongPassword } = require('./authValidators');

const updateProfile = [
  body('email').optional().isEmail().withMessage('Invalid email format').normalizeEmail(),
  body('name').optional().isString().trim().isLength({ max: 100 }), optionalPhone('phone'),
  body('password').optional().isString().custom((value) => !value.trim() || (value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value))).withMessage('Password must be at least 8 characters long and contain both letters and numbers')
];
const setting = (field) => [body(field).optional().isString().trim().isLength({ max: 10000 }).withMessage(`${field} is too long`)];
const allocateRoom = [
  body('request_id').isInt({ min: 1 }).withMessage('request_id must be a positive integer').toInt(),
  body('bed_id').isInt({ min: 1 }).withMessage('bed_id must be a positive integer').toInt()
];
const studentId = [positiveId('sid')];
const updateStudent = [
  ...studentId, body('name').optional().isString().trim().notEmpty().isLength({ max: 100 }),
  body('gender').optional().isString().trim().isLength({ max: 20 }), optionalPhone('phone'),
  body('course').optional().isString().trim().isLength({ max: 100 }), body('guardian_name').optional().isString().trim().isLength({ max: 100 }),
  optionalPhone('guardian_phone'), body('is_active').optional().isBoolean().toBoolean()
];
const fee = [
  body('student_id').isInt({ min: 1 }).withMessage('Missing fee details').toInt(), requiredText('type', 'Missing fee details').isLength({ max: 50 }),
  body('amount').exists({ checkFalsy: true }).withMessage('Missing fee details').bail().isFloat({ min: 0 }).withMessage('Amount must be a non-negative number').toFloat(),
  requiredText('month', 'Missing fee details').matches(/^\d{4}-\d{2}$/).withMessage('Month must be YYYY-MM')
];
const autoGenerateFees = [
  body('month').optional({ nullable: true, checkFalsy: true }).matches(/^\d{4}-\d{2}$/).withMessage('Month must be in YYYY-MM format (e.g. 2026-10)')
];
const menu = [
  body('menu').isArray().withMessage('Menu must be an array'),
  body('menu.*.day').isString().trim().notEmpty().withMessage('Missing menu details').isLength({ max: 20 }),
  body('menu.*.breakfast').optional({ checkFalsy: false }).isString().trim().isLength({ max: 200 }),
  body('menu.*.lunch').optional({ checkFalsy: false }).isString().trim().isLength({ max: 200 }),
  body('menu.*.dinner').optional({ checkFalsy: false }).isString().trim().isLength({ max: 200 })
];
const itemAction = (itemParam) => [...action, positiveId(itemParam)];

module.exports = { updateProfile, setting, allocateRoom, studentId, updateStudent, fee, autoGenerateFees, menu, itemAction };
