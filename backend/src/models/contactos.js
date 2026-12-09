const pool = require('../config/database');

class Contactos {
  static async create({ nombre, email, telefono, asunto, mensaje }) {
    const [result] = await pool.query(
      'INSERT INTO contactos (nombre, email, telefono, asunto, mensaje, fecha_creacion) VALUES (?, ?, ?, ?, ?, NOW())',
      [nombre, email, telefono || null, asunto || null, mensaje]
    );
    return {
      id: result.insertId,
      nombre,
      email,
      telefono,
      asunto,
      mensaje,
      fecha_creacion: new Date()
    };
  }

  static async getAll() {
    const [rows] = await pool.query('SELECT * FROM contactos ORDER BY fecha_creacion DESC');
    return rows;
  }
}

module.exports = Contactos;
