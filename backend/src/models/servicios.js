const pool = require('../config/database');

class Servicios {
  static async getAll() {
    const [rows] = await pool.query('SELECT * FROM servicios WHERE activo = 1 ORDER BY orden ASC');
    return rows;
  }

  static async getById(id) {
    const [rows] = await pool.query('SELECT * FROM servicios WHERE id = ?', [id]);
    return rows[0] || null;
  }
}

module.exports = Servicios;
