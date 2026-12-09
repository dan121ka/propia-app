const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function seed() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  try {
    console.log('[SEED] Ejecutando schema.sql en MySQL propia_db...');
    const sql = fs.readFileSync(path.resolve(__dirname, 'schema.sql'), 'utf8');
    await connection.query(sql);
    console.log('[OK] Base de datos propia_db creada y poblada exitosamente.');
  } catch (err) {
    console.error('[ERROR] Error al poblar propia_db:', err);
  } finally {
    await connection.end();
  }
}

seed();
