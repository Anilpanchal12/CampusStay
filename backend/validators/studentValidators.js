const { body, param } = require('express-validator');
const { requiredText, positiveId, isoDate } = require('./commonValidators');

const MAX_LEAVE_DAYS = 30;

const requestRoom = [requiredText('pref_room_type', 'Room preference is required').isLength({ max: 50 }), body('reason').optional().isString().trim().isLength({ max: 200 })];
const leave = [
  isoDate('start'), isoDate('end'), requiredText('reason', 'Missing leave details').isLength({ max: 200 }),
  body('end').custom((end, { req }) => {
    if (end < req.body.start) throw new Error('End date must be on or after start date');
    const startDate = new Date(`${req.body.start}T00:00:00Z`);
    const endDate = new Date(`${end}T00:00:00Z`);
    const days = Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
    if (days > MAX_LEAVE_DAYS) throw new Error(`Leave cannot exceed ${MAX_LEAVE_DAYS} days (requested: ${days} days)`);
    return true;
  })
];
const complaint = [requiredText('category', 'Missing complaint details').isLength({ max: 50 }), requiredText('desc', 'Missing complaint details').isLength({ max: 300 })];
const fee = [positiveId('fid')];
const mealSkip = [isoDate('date'), requiredText('meal_type', 'Date and meal type are required').isLength({ max: 50 })];
const specialMeal = [isoDate('date'), requiredText('desc', 'Date and description are required').isLength({ max: 300 })];
const feedback = [body('rating').exists({ checkFalsy: true }).withMessage('Rating and comments are required').bail().isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5').toInt(), requiredText('comments', 'Rating and comments are required').isLength({ max: 300 })];

module.exports = { requestRoom, leave, complaint, fee, mealSkip, specialMeal, feedback };
