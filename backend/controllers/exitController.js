const { ExitRequest } = require('../models');
const { success, failure } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { deleteStudentWithExport } = require('../services/wardenService');

const approve = asyncHandler(async (req, res) => {
  const request = await ExitRequest.findByPk(Number(req.params.reqId));
  if (!request || request.status !== 'Pending') return failure(res, { statusCode: 400, message: 'Invalid request' });
  const exportData = await deleteStudentWithExport(request.studentId, request.id);
  return success(res, { message: 'Approved, data deleted, bed vacated.', data: { export_data: exportData } });
});

module.exports = { approve };
