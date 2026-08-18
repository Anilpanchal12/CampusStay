const { User } = require('../models');
const { failure } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const authenticate = asyncHandler(async (req, res, next) => {
  if (!req.session || !req.session.userId) {
    return failure(res, { statusCode: 401, message: 'Unauthorized. Please log in.' });
  }

  try {
    const user = await User.findByPk(req.session.userId);
    if (!user) return failure(res, { statusCode: 401, message: 'Unauthorized. Please log in.' });
    if (!user.isActive) return failure(res, { statusCode: 403, message: 'Account has been deactivated by the Warden.' });
    
    req.user = user;
    return next();
  } catch (err) {
    return failure(res, { statusCode: 500, message: 'Internal Server Error.' });
  }
});

module.exports = { authenticate };
