function success(res, data, message, status = 200) {
  return res.status(status).json({
    success: true,
    data: data ?? null,
    message: message || undefined,
  });
}

function fail(res, statusCode, errorCode, message) {
  return res.status(statusCode).json({
    success: false,
    error: errorCode,
    message,
    statusCode,
  });
}

module.exports = { success, fail };
