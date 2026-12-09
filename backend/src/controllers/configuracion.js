const Configuracion = require('../models/configuracion');

async function getAll(req, res, next) {
  try {
    const data = await Configuracion.getAll();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll };
