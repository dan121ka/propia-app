function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = err.message || 'Error interno del servidor';
  console.error(`[ERROR] ${req.method} ${req.url} ->`, message);
  res.status(status).json({ error: message, status });
}

module.exports = errorHandler;
