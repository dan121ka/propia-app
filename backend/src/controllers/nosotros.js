const Nosotros = require('../models/nosotros');

async function getAll(req, res, next) {
  try {
    const data = await Nosotros.getAll();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll };
