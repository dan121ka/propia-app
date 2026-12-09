const Precios = require('../models/precios');

async function getAll(req, res, next) {
  try {
    const data = await Precios.getAll();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll };
