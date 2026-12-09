const pool = require('../config/database');

class Galeria {
  static async getAll() {
    const [rows] = await pool.query('SELECT * FROM galeria ORDER BY orden ASC');
    return rows;
  }
}

module.exports = Galeria;
