const path = require('path');
const { toErrorResponse } = require('../utils/apiError');

function errorHandler(err, req, res, next) {
  const { status, body } = toErrorResponse(err);

  // If the request expects HTML (browser navigation), show a simple error page.
  if (req.accepts('html') && !req.path.startsWith('/products') && !req.path.startsWith('/favorites')) {
    return res.status(status).sendFile(path.join(__dirname, '..', '..', 'public', 'errors', 'not-found.html'));
  }

  return res.status(status).json(body);
}

function notFound(req, res) {
  // For unknown routes, "properly redirected" to a not-found page.
  if (req.accepts('html')) {
    return res.redirect('/errors/not-found');
  }
  return res.status(404).json({
    Error: { Code: 'NotFound', Message: 'Route not found.' },
    RequestId: 'N/A',
    Status: 404
  });
}

module.exports = { errorHandler, notFound };
