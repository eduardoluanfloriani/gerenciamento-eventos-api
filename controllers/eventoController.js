// =====================================================
// Controller: eventos
// Recebe a requisição, chama o Model e devolve a resposta.
// Erros são repassados para o middleware de erro (Dia 5)
// via next(erro), nunca tratados "na mão" aqui.
// =====================================================
const eventoModel = require('../models/eventoModel');

// GET /eventos — Dia 3 → Dia 11 (busca, filtro e paginação)
async function listar(req, res, next) {
  try {
    const { busca, categoria, futuros, limit, offset } = req.query;

    const filtros = {
      busca: busca ? String(busca).trim() : undefined,
      categoria: categoria ? String(categoria).trim() : undefined,
      futuros: futuros === 'true',
      limit: limit ? parseInt(limit, 10) : undefined,
      offset: offset ? parseInt(offset, 10) : undefined
    };

    const resultado = await eventoModel.listarTodos(filtros);
    res.status(200).json(resultado);
  } catch (erro) {
    next(erro);
  }
}

// GET /eventos/categorias/listar — Dia 11
async function listarCategorias(req, res, next) {
  try {
    const categorias = await eventoModel.listarCategorias();
    res.status(200).json(categorias);
  } catch (erro) {
    next(erro);
  }
}

// GET /eventos/estatisticas/categorias — Dia 12
async function contarPorCategoria(req, res, next) {
  try {
    const dados = await eventoModel.contarPorCategoria();
    res.status(200).json(dados);
  } catch (erro) {
    next(erro);
  }
}

// GET /eventos/estatisticas/meses — Dia 12
async function contarPorMes(req, res, next) {
  try {
    const dados = await eventoModel.contarPorMes();
    res.status(200).json(dados);
  } catch (erro) {
    next(erro);
  }
}

// GET /eventos/:id — Dia 3
async function buscarPorId(req, res, next) {
  try {
    const { id } = req.params;
    const evento = await eventoModel.buscarPorId(id);

    if (!evento) {
      return res.status(404).json({ erro: 'Evento não encontrado.' });
    }

    res.status(200).json(evento);
  } catch (erro) {
    next(erro);
  }
}

// POST /eventos — Dia 4
async function criar(req, res, next) {
  try {
    const novoEvento = await eventoModel.criar(req.body);
    res.status(201).json(novoEvento);
  } catch (erro) {
    next(erro);
  }
}

// PUT /eventos/:id — Dia 4
async function atualizar(req, res, next) {
  try {
    const { id } = req.params;
    const eventoExistente = await eventoModel.buscarPorId(id);

    if (!eventoExistente) {
      return res.status(404).json({ erro: 'Evento não encontrado.' });
    }

    const eventoAtualizado = await eventoModel.atualizar(id, req.body);
    res.status(200).json(eventoAtualizado);
  } catch (erro) {
    next(erro);
  }
}

// DELETE /eventos/:id — Dia 5
async function remover(req, res, next) {
  try {
    const { id } = req.params;
    const eventoExistente = await eventoModel.buscarPorId(id);

    if (!eventoExistente) {
      return res.status(404).json({ erro: 'Evento não encontrado.' });
    }

    await eventoModel.remover(id);
    res.status(204).send();
  } catch (erro) {
    next(erro);
  }
}

module.exports = {
  listar,
  listarCategorias,
  contarPorCategoria,
  contarPorMes,
  buscarPorId,
  criar,
  atualizar,
  remover
};