const pool = require('../config/database');

class Precios {
  static async getAll() {
    const [rows] = await pool.query('SELECT * FROM precios ORDER BY orden ASC');
    return rows.map(r => {
      let caracs = r.caracteristicas;
      if (typeof caracs === 'string') {
        try { caracs = JSON.parse(caracs); } catch (_) { caracs = []; }
      }
      return { ...r, caracteristicas: Array.isArray(caracs) ? caracs : [] };
    });
  }
}

module.exports = Precios;
