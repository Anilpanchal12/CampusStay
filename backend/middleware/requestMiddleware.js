const logger = require('../utils/logger');

function requestLogger(req, res, next) {
  const startedAt = Date.now();
  res.on('finish', () => logger.info('request_completed', {
    method: req.method,
    path: req.originalUrl,
    statusCode: res.statusCode,
    durationMs: Date.now() - startedAt,
    ip: req.ip
  }));
  next();
}

function rejectPrototypeKeys(req, res, next) {
  const unsafeKey = (value) => {
    if (!value || typeof value !== 'object') return false;
    return Object.keys(value).some((key) => key === '__proto__' || key === 'constructor' || key === 'prototype' || unsafeKey(value[key]));
  };
  if (unsafeKey(req.body) || unsafeKey(req.query) || unsafeKey(req.params)) {
    return res.status(400).json({ success: false, message: 'Invalid request payload.', error: 'Invalid request payload.', errors: [] });
  }
  return next();
}

module.exports = { requestLogger, rejectPrototypeKeys };
