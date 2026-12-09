const pool = require('../config/database');

class Nosotros {
  static async getAll() {
    const [rows] = await pool.query('SELECT * FROM nosotros ORDER BY orden ASC');
    return rows;
  }
}

module.exports = Nosotros;
