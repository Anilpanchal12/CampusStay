function success(res, { statusCode = 200, message, data } = {}) {
  const body = { success: true, message: message || 'Success' };
  if (data !== undefined) {
    body.data = data;
    // Legacy Flask clients read response fields directly. Keep those fields while
    // also exposing the standardized data envelope.
    if (data && typeof data === 'object' && !Array.isArray(data)) Object.assign(body, data);
  }
  return res.status(statusCode).json(body);
}

function failure(res, { statusCode = 500, message = 'Internal server error', errors = [] } = {}) {
  return res.status(statusCode).json({ success: false, message, error: message, errors });
}

module.exports = { success, failure };
