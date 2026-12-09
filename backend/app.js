const path = require('path');
require('dotenv').config({
  path: path.resolve(__dirname, '.env'),
});

const app = require('./src/app');
const pool = require('./src/config/database');

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  pool.getConnection()
    .then((connection) => {
      console.log('[OK] Conexion exitosa a MySQL XAMPP (Base de datos: ' + (process.env.DB_NAME || 'propia_db') + ')');
      connection.release();
      app.listen(PORT, () => {
        console.log(`[INFO] PropIA Backend API corriendo en http://localhost:${PORT}`);
      });
    })
    .catch((error) => {
      console.error('[ERROR] Error fatal al conectar con la base de datos:', error.message);
      process.exit(1);
    });
}

module.exports = app;
