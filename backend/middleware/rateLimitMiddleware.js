const rateLimit = require('express-rate-limit');
const { failure } = require('../utils/apiResponse');

const onLimitReached = (_req, res) => failure(res, { statusCode: 429, message: 'Too many requests. Please try again later.' });

const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: Number(process.env.RATE_LIMIT_MAX || 300), standardHeaders: 'draft-8', legacyHeaders: false, handler: onLimitReached });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: Number(process.env.AUTH_RATE_LIMIT_MAX || 10), standardHeaders: 'draft-8', legacyHeaders: false, handler: onLimitReached });

module.exports = { apiLimiter, authLimiter };
