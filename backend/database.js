require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host:     process.env.POSTGRES_HOST     || 'localhost',
  port:     parseInt(process.env.POSTGRES_PORT || '5432'),
  database: process.env.POSTGRES_DB       || 'portal_wifi',
  user:     process.env.POSTGRES_USER     || 'portal',
  password: process.env.POSTGRES_PASSWORD || 'secret',
});

async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id        SERIAL PRIMARY KEY,
      cpf       TEXT NOT NULL UNIQUE,
      conta     TEXT NOT NULL,
      ativo     BOOLEAN NOT NULL DEFAULT TRUE,
      criado_em TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);
}

module.exports = { pool, initDB };
