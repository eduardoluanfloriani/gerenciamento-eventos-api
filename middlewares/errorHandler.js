// =====================================================
// Dia 5 — Tratamento centralizado de erros
// Todo erro passado via next(erro) cai aqui.
// Precisa ter os 4 parâmetros (err, req, res, next)
// para o Express reconhecer como error handler.
// =====================================================
function errorHandler(erro, req, res, next) {
  // Log completo no servidor (para debugging do dev)
  console.error('🔥 Erro capturado:', {
    mensagem: erro.message,
    codigo: erro.code,
    stack: erro.stack,
    rota: req.originalUrl,
    metodo: req.method
  });

  // Ambiente de produção não deve vazar detalhes técnicos
  const isProduction = process.env.NODE_ENV === 'production';

  // Erros conhecidos do MySQL (mysql2) tratados com mensagens amigáveis
  if (erro.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ erro: 'Já existe um registro com esse valor.' });
  }

  if (erro.code === 'ER_NO_REFERENCED_ROW_2' || erro.code === 'ER_NO_REFERENCED_ROW') {
    return res.status(400).json({ erro: 'Referência inválida. Verifique os dados enviados.' });
  }

  if (erro.code === 'ER_BAD_FIELD_ERROR') {
    return res.status(400).json({ erro: 'Campo inválido na requisição.' });
  }

  if (erro.code === 'ECONNREFUSED' || erro.code === 'PROTOCOL_CONNECTION_LOST') {
    return res.status(503).json({ erro: 'Serviço temporariamente indisponível.' });
  }

  // Erros de validação do Joi/Zod (se usar)
  if (erro.status === 400) {
    return res.status(400).json({ erro: erro.message || 'Dados inválidos.' });
  }

  // Erros de autenticação/autorização
  if (erro.status === 401) {
    return res.status(401).json({ erro: 'Não autorizado. Faça login novamente.' });
  }

  if (erro.status === 403) {
    return res.status(403).json({ erro: 'Acesso negado.' });
  }

  // Erro genérico não mapeado
  return res.status(500).json({
    erro: isProduction ? 'Erro interno do servidor.' : (erro.message || 'Erro interno do servidor.')
  });
}

// Rota não encontrada (404 para caminhos inexistentes)
function rotaNaoEncontrada(req, res) {
  res.status(404).json({ erro: 'Recurso não encontrado.' });
}

module.exports = { errorHandler, rotaNaoEncontrada };