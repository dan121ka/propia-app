const pool = require('../config/database');

class Especialidades {
  static async getAll() {
    const [rows] = await pool.query('SELECT * FROM especialidades WHERE disponible = 1 ORDER BY orden ASC');
    return rows;
  }

  static async getById(id) {
    const [rows] = await pool.query('SELECT * FROM especialidades WHERE id = ?', [id]);
    return rows[0] || null;
  }

  static async getByCategoria(categoria) {
    const [rows] = await pool.query('SELECT * FROM especialidades WHERE categoria = ? AND disponible = 1 ORDER BY orden ASC', [categoria]);
    return rows;
  }
}

module.exports = Especialidades;
