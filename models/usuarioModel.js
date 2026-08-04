// =====================================================
// Model: usuarios
// =====================================================
const { pool } = require('../config/db');

async function buscarPorEmail(email) {
  const [linhas] = await pool.query(
    'SELECT * FROM usuarios WHERE email = ?',
    [email]
  );
  return linhas[0] || null;
}

async function buscarPorId(id) {
  const [linhas] = await pool.query(
    'SELECT id, nome, email, criado_em FROM usuarios WHERE id = ?',
    [id]
  );
  return linhas[0] || null;
}

async function criar({ nome, email, senha_hash }) {
  const [resultado] = await pool.query(
    'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
    [nome, email, senha_hash]
  );
  return buscarPorId(resultado.insertId);
}

module.exports = { buscarPorEmail, buscarPorId, criar };