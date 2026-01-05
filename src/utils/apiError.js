const crypto = require('crypto');

class ApiError extends Error {
  constructor(status, code, message, extra = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

// AWS SimpleDB style-ish error structure
function toErrorResponse(err) {
  const requestId = crypto.randomUUID?.() || crypto.randomBytes(16).toString('hex');

  const code = err.code || 'InternalError';
  const message = err.message || 'An unexpected error occurred.';
  const status = err.status || 500;

  const body = {
    Error: {
      Code: code,
      Message: message
    },
    RequestId: requestId,
    Status: status
  };

  if (err.extra && Object.keys(err.extra).length) {
    body.Extra = err.extra;
  }

  return { status, body };
}

module.exports = { ApiError, toErrorResponse };
