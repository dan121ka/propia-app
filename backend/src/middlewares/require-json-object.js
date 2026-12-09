function requireJsonObject(req, res, next) {
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    if (req.headers['content-type'] && req.headers['content-type'].includes('application/json')) {
      if (typeof req.body !== 'object' || req.body === null || Array.isArray(req.body)) {
        return res.status(400).json({ error: 'El cuerpo de la solicitud debe ser un objeto JSON valido' });
      }
    }
  }
  next();
}

module.exports = requireJsonObject;
