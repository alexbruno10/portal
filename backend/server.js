require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { pool, initDB } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middlewares ---

app.use(express.json());

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || '*',
  methods: ['POST', 'GET'],
}));

const authLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Muitas tentativas. Aguarde 1 minuto.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// --- Helpers ---

function isValidCPF(cpf) {
  if (!/^\d{11}$/.test(cpf)) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(cpf[i]) * (10 - i);
  let rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  if (rest !== parseInt(cpf[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(cpf[i]) * (11 - i);
  rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  return rest === parseInt(cpf[10]);
}

function isValidConta(conta) {
  return /^\d{4,8}$/.test(conta);
}

// --- Rotas ---

app.post('/api/auth', authLimiter, async (req, res) => {
  const { cpf, conta } = req.body;

  if (!cpf || !conta) {
    return res.status(400).json({ success: false, message: 'CPF e conta corrente sao obrigatorios.' });
  }

  if (!isValidCPF(String(cpf))) {
    return res.status(400).json({ success: false, message: 'CPF invalido.' });
  }

  if (!isValidConta(String(conta))) {
    return res.status(400).json({ success: false, message: 'Conta corrente invalida.' });
  }

  try {
    const { rows } = await pool.query(
      'SELECT id, ativo FROM usuarios WHERE cpf = $1 AND conta = $2',
      [String(cpf), String(conta)]
    );

    const usuario = rows[0];

    if (!usuario) {
      return res.status(401).json({ success: false, message: 'CPF ou conta corrente nao encontrados.' });
    }

    if (!usuario.ativo) {
      return res.status(403).json({ success: false, message: 'Acesso bloqueado. Entre em contato com o suporte.' });
    }

    return res.json({ success: true, message: 'Acesso liberado.' });

  } catch (err) {
    console.error('[ERRO] /api/auth:', err.message);
    return res.status(500).json({ success: false, message: 'Erro interno do servidor.' });
  }
});

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// --- Start ---

initDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('[ERRO] Falha ao iniciar banco:', err.message);
    process.exit(1);
  });
