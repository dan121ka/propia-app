const Contactos = require('../models/contactos');

async function create(req, res, next) {
  try {
    const { nombre, email, telefono, asunto, mensaje } = req.body;
    if (!nombre || !email || !mensaje) {
      return res.status(400).json({ error: 'Nombre, email y mensaje son campos obligatorios.' });
    }
    const nuevo = await Contactos.create({ nombre, email, telefono, asunto, mensaje });
    res.status(201).json({
      message: 'Mensaje de contacto recibido correctamente por el equipo de PropIA.',
      data: nuevo
    });
  } catch (err) {
    next(err);
  }
}

async function getAll(req, res, next) {
  try {
    const data = await Contactos.getAll();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { create, getAll };
