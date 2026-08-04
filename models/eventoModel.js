// =====================================================
// Model: eventos
// Toda a comunicação SQL com a tabela `eventos` fica
// centralizada aqui (camada M do MVC)
// =====================================================
const { pool } = require('../config/db');

// Dia 3 → Dia 11 — listar eventos com busca, filtro e paginação
async function listarTodos(filtros = {}) {
  const { busca, categoria, futuros, limit, offset } = filtros;

  const condicoes = [];
  const valores = [];

  if (busca) {
    condicoes.push('nome LIKE ?');
    valores.push(`%${busca}%`);
  }

  if (categoria) {
    condicoes.push('categoria = ?');
    valores.push(categoria);
  }

  if (futuros) {
    condicoes.push('data_evento >= NOW()');
  }

  const whereSql = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : '';

  // Total de registros que batem com o filtro (para paginação no front)
  const [totalLinhas] = await pool.query(
    `SELECT COUNT(*) AS total FROM eventos ${whereSql}`,
    valores
  );
  const total = totalLinhas[0].total;

  const limiteNum = Number.isInteger(limit) && limit > 0 ? limit : 9;
  const offsetNum = Number.isInteger(offset) && offset >= 0 ? offset : 0;

  const [linhas] = await pool.query(
    `SELECT * FROM eventos ${whereSql} ORDER BY data_evento ASC LIMIT ? OFFSET ?`,
    [...valores, limiteNum, offsetNum]
  );

  return { dados: linhas, total, limit: limiteNum, offset: offsetNum };
}

// Dia 11 — lista de categorias distintas (para popular o filtro no front)
async function listarCategorias() {
  const [linhas] = await pool.query(
    'SELECT DISTINCT categoria FROM eventos WHERE categoria IS NOT NULL ORDER BY categoria ASC'
  );
  return linhas.map((linha) => linha.categoria);
}

// Dia 3 — buscar um evento por id
async function buscarPorId(id) {
  const [linhas] = await pool.query(
    'SELECT * FROM eventos WHERE id = ?',
    [id]
  );
  return linhas[0] || null;
}

// Dia 4 — cadastrar novo evento
async function criar(evento) {
  const {
    nome,
    descricao,
    data_evento,
    local,
    categoria,
    capacidade,
    imagem_url,
    usuario_id
  } = evento;

  const [resultado] = await pool.query(
    `INSERT INTO eventos
      (nome, descricao, data_evento, local, categoria, capacidade, imagem_url, usuario_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      nome,
      descricao || null,
      data_evento,
      local,
      categoria,
      capacidade || 0,
      imagem_url || null,
      usuario_id
    ]
  );

  return buscarPorId(resultado.insertId);
}

// Dia 4 — editar evento existente
async function atualizar(id, evento) {
  const {
    nome,
    descricao,
    data_evento,
    local,
    categoria,
    capacidade,
    imagem_url
  } = evento;

  await pool.query(
    `UPDATE eventos SET
      nome = ?,
      descricao = ?,
      data_evento = ?,
      local = ?,
      categoria = ?,
      capacidade = ?,
      imagem_url = ?
     WHERE id = ?`,
    [nome, descricao || null, data_evento, local, categoria, capacidade || 0, imagem_url || null, id]
  );

  return buscarPorId(id);
}

// Dia 5 — remover evento
async function remover(id) {
  const [resultado] = await pool.query(
    'DELETE FROM eventos WHERE id = ?',
    [id]
  );
  return resultado.affectedRows > 0;
}
// Dia 12 — eventos agrupados por categoria
async function contarPorCategoria() {
  const [linhas] = await pool.query(
    `SELECT categoria, COUNT(*) AS total 
     FROM eventos 
     WHERE categoria IS NOT NULL 
     GROUP BY categoria 
     ORDER BY total DESC`
  );
  return linhas;
}

// Dia 12 — eventos agrupados por mês (últimos 12 meses)
async function contarPorMes() {
  const [linhas] = await pool.query(
    `SELECT 
       DATE_FORMAT(data_evento, '%Y-%m') AS mes,
       COUNT(*) AS total
     FROM eventos
     WHERE data_evento >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
     GROUP BY mes
     ORDER BY mes ASC`
  );
  return linhas;
}

module.exports = {
  listarTodos,
  listarCategorias,
  buscarPorId,
  criar,
  atualizar,
  remover,
  contarPorCategoria,
  contarPorMes
};