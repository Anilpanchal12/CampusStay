const { validationResult } = require('express-validator');
const { failure } = require('../utils/apiResponse');

function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = result.array().map((error) => ({ field: error.path, message: error.msg }));
  return failure(res, { statusCode: 400, message: errors[0].message, errors });
}

module.exports = { validate };
