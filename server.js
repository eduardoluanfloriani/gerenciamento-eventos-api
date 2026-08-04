// =====================================================
// Dia 2 — Servidor Express básico
// (evoluído nos dias seguintes com rotas e middlewares)
// =====================================================
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const { testarConexao } = require('./config/db');
const eventoRoutes = require('./routes/eventoRoutes');
const { errorHandler, rotaNaoEncontrada } = require('./middlewares/errorHandler');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares globais
app.use(cors());
app.use(express.json());
app.use('/auth', authRoutes);

// Front-end estático (Dia 6) — abrir http://localhost:3000
app.use(express.static('public'));

// Rota de teste da API ("Hello API funcionando")
app.get('/api', (req, res) => {
  res.json({ mensagem: 'Hello API funcionando 🚀 — Gerenciamento de Eventos' });
});

// Rotas da aplicação
app.use('/eventos', eventoRoutes);

// 404 para rotas inexistentes
app.use(rotaNaoEncontrada);

// Middleware de erro (Dia 5) — deve ser o ÚLTIMO app.use
app.use(errorHandler);

app.listen(PORT, async () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  await testarConexao();
});
