const pool = require('../config/database');

class Configuracion {
  static async getAll() {
    const [rows] = await pool.query('SELECT clave, valor, tipo, descripcion FROM configuracion');
    const map = {};
    rows.forEach(r => { map[r.clave] = r.valor; });
    return { list: rows, map };
  }

  static async getByClave(clave) {
    const [rows] = await pool.query('SELECT clave, valor, tipo, descripcion FROM configuracion WHERE clave = ?', [clave]);
    return rows[0] || null;
  }
}

module.exports = Configuracion;
