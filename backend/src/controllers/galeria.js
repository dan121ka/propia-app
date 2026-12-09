const Galeria = require('../models/galeria');

async function getAll(req, res, next) {
  try {
    const data = await Galeria.getAll();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll };
