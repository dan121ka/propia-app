const path = require('path');
require('dotenv').config({
  path: path.resolve(__dirname, '../.env'),
});

const app = require('./app');
const pool = require('./config/database');
const { warmUpOllama } = require('./controllers/chatbot');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    const connection = await pool.getConnection();
    console.log('[OK] Conexion exitosa a MySQL XAMPP (Base de datos: ' + (process.env.DB_NAME || 'propia_db') + ')');
    connection.release();

    app.listen(PORT, () => {
      console.log(`[INFO] PropIA Inmobiliaria API corriendo en http://localhost:${PORT}`);
      console.log(`[INFO] Endpoints disponibles:`);
      console.log(`   - http://localhost:${PORT}/api/configuracion`);
      console.log(`   - http://localhost:${PORT}/api/servicios`);
      console.log(`   - http://localhost:${PORT}/api/especialidades (propiedades)`);
      console.log(`   - http://localhost:${PORT}/api/nosotros`);
      console.log(`   - http://localhost:${PORT}/api/precios`);
      console.log(`   - http://localhost:${PORT}/api/galeria`);
      console.log(`   - http://localhost:${PORT}/api/contactos`);
      console.log(`   - http://localhost:${PORT}/api/chatbot`);
      console.log(`   - http://localhost:${PORT}/api/chatbot/stream`);

      // Pre-cargar Gemma 3 en memoria en segundo plano para respuestas inmediatas
      warmUpOllama();
    });
  } catch (error) {
    console.error('[ERROR] Error fatal al conectar con la base de datos MySQL:', error.message);
    process.exit(1);
  }
}

start();
