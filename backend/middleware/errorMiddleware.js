const { ValidationError, UniqueConstraintError, ForeignKeyConstraintError } = require('sequelize');
const { failure } = require('../utils/apiResponse');
const logger = require('../utils/logger');

function notFound(req, res) {
  return failure(res, { statusCode: 404, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(error, req, res, _next) {
  logger.error(error.message, { stack: error.stack, method: req.method, path: req.originalUrl });
  if (res.headersSent) return;
  if (error instanceof UniqueConstraintError) {
    return failure(res, { statusCode: 400, message: 'A record with one of these unique values already exists.', errors: error.errors.map((item) => ({ field: item.path, message: item.message })) });
  }
  if (error instanceof ForeignKeyConstraintError) return failure(res, { statusCode: 400, message: 'The referenced record does not exist.' });
  if (error instanceof ValidationError) {
    return failure(res, { statusCode: 400, message: 'Validation failed.', errors: error.errors.map((item) => ({ field: item.path, message: item.message })) });
  }
  return failure(res, { statusCode: error.statusCode || 500, message: error.expose ? error.message : 'Internal server error' });
}

module.exports = { notFound, errorHandler };
