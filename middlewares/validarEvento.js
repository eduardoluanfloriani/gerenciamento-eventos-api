// =====================================================
// Dia 4 — Validação básica dos campos obrigatórios
// Roda antes do controller nas rotas POST e PUT
// =====================================================
function validarEvento(req, res, next) {
  const { nome, data_evento, local, categoria, capacidade, usuario_id } = req.body;
  const erros = [];

  if (!nome || typeof nome !== 'string' || nome.trim().length === 0) {
    erros.push('O campo "nome" é obrigatório e deve ser um texto.');
  }

  if (!data_evento || isNaN(Date.parse(data_evento))) {
    erros.push('O campo "data_evento" é obrigatório e deve ser uma data válida (ex: 2026-08-10 09:00:00).');
  }

  if (!local || typeof local !== 'string' || local.trim().length === 0) {
    erros.push('O campo "local" é obrigatório e deve ser um texto.');
  }

  if (!categoria || typeof categoria !== 'string' || categoria.trim().length === 0) {
    erros.push('O campo "categoria" é obrigatório e deve ser um texto.');
  }

  if (capacidade !== undefined && (isNaN(capacidade) || Number(capacidade) < 0)) {
    erros.push('O campo "capacidade" deve ser um número igual ou maior que zero.');
  }

  // usuario_id só é obrigatório na criação (POST); no PUT o evento já existe
  if (req.method === 'POST' && !usuario_id) {
    erros.push('O campo "usuario_id" é obrigatório.');
  }

  if (erros.length > 0) {
    return res.status(400).json({ erro: 'Dados inválidos.', detalhes: erros });
  }

  next();
}

module.exports = validarEvento;
