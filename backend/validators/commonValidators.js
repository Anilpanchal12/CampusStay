const { body, param } = require('express-validator');

const phonePattern = /^[+]?[-()\d\s]{7,20}$/;

const requiredText = (field, message = `${field} is required`) => body(field).exists({ checkFalsy: true }).withMessage(message).bail().isString().withMessage(message).trim().notEmpty().withMessage(message);
const optionalPhone = (field) => body(field).optional({ nullable: true, checkFalsy: true }).isString().trim().matches(phonePattern).withMessage(`${field} must be a valid phone number`);
const positiveId = (field) => param(field).isInt({ min: 1 }).withMessage(`${field} must be a positive integer`).toInt();
const isoDate = (field) => requiredText(field, `${field} is required`).bail().isISO8601({ strict: true }).withMessage(`${field} must be a valid YYYY-MM-DD date`);
const action = [requiredText('action', 'Action is required').isLength({ max: 20 }).withMessage('Action is too long')];

module.exports = { requiredText, optionalPhone, positiveId, isoDate, action };
