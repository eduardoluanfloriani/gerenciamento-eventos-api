// =====================================================
// Dia 2 — Configuração da conexão com o banco de dados
// =====================================================
require('dotenv').config();
const mysql = require('mysql2/promise');

// Pool de conexões: mais eficiente que abrir/fechar uma conexão
// a cada requisição (recomendado para APIs Express)
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Testa a conexão assim que o servidor sobe
async function testarConexao() {
  try {
    const conexao = await pool.getConnection();
    console.log('✅ Conectado ao banco de dados MySQL:', process.env.DB_NAME);
    conexao.release();
  } catch (erro) {
    console.error('❌ Erro ao conectar ao banco de dados:', erro.message);
  }
}

module.exports = { pool, testarConexao };
