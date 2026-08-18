const { failure } = require('../utils/apiResponse');

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) return failure(res, { statusCode: 401, message: 'Unauthorized. Please log in.' });
    if (!roles.includes(req.user.role)) {
      const role = roles.length === 1 ? roles[0] : 'required';
      return failure(res, { statusCode: 403, message: `Forbidden. ${role.charAt(0).toUpperCase() + role.slice(1)} privileges required.` });
    }
    return next();
  };
}

module.exports = { authorize };
