const Especialidades = require('../models/especialidades');

async function getAll(req, res, next) {
  try {
    const { categoria } = req.query;
    let data;
    if (categoria && categoria !== 'Todas') {
      data = await Especialidades.getByCategoria(categoria);
    } else {
      data = await Especialidades.getAll();
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const item = await Especialidades.getById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Propiedad no encontrada' });
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, getById };
