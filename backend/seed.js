// Script para popular o banco com usuarios de teste.
// Execute: node seed.js

require('dotenv').config();
const { pool, initDB } = require('./database');

const usuarios = [
  { cpf: '52998224725', conta: '12345' },
  { cpf: '11144477735', conta: '98765' },
  { cpf: '09670500656', conta: '1048430' }
];

async function seed() {
  await initDB();

  for (const u of usuarios) {
    await pool.query(
      'INSERT INTO usuarios (cpf, conta) VALUES ($1, $2) ON CONFLICT (cpf) DO NOTHING',
      [u.cpf, u.conta]
    );
  }

  console.log(`${usuarios.length} usuario(s) processado(s) com sucesso.`);
  await pool.end();
}

seed().catch((err) => {
  console.error('[ERRO] seed:', err.message);
  process.exit(1);
});
