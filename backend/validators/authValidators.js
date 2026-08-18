const { body } = require('express-validator');
const { requiredText, optionalPhone } = require('./commonValidators');

const strongPassword = (field = 'password') => body(field)
  .isString().withMessage('Password is required')
  .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long and contain both letters and numbers')
  .matches(/[A-Za-z]/).withMessage('Password must be at least 8 characters long and contain both letters and numbers')
  .matches(/\d/).withMessage('Password must be at least 8 characters long and contain both letters and numbers');

const register = [
  requiredText('student_id_num', 'Missing required fields').isLength({ max: 50 }),
  requiredText('name', 'Missing required fields').isLength({ max: 100 }),
  requiredText('email', 'Missing required fields').isEmail().withMessage('Invalid email format').normalizeEmail(),
  requiredText('password', 'Missing required fields'), strongPassword(),
  body('gender').optional().isString().trim().isLength({ max: 20 }),
  optionalPhone('phone'), body('course').optional().isString().trim().isLength({ max: 100 }),
  body('guardian_name').optional().isString().trim().isLength({ max: 100 }), optionalPhone('guardian_phone')
];

const login = [
  requiredText('email', 'Missing email or password').isEmail().withMessage('Invalid credentials').normalizeEmail(),
  requiredText('password', 'Missing email or password')
];

const refresh = [body('refreshToken').optional().isString().isLength({ min: 20 }).withMessage('Invalid refresh token')];

module.exports = { register, login, refresh, strongPassword };
