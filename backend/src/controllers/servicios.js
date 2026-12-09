const Servicios = require('../models/servicios');

async function getAll(req, res, next) {
  try {
    const data = await Servicios.getAll();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll };
