// =====================================================
// Rotas: /eventos
// =====================================================
const express = require('express');
const router = express.Router();

const eventoController = require('../controllers/eventoController');
const validarEvento = require('../middlewares/validarEvento');
const autenticar = require('../middlewares/autenticacao');

// Dia 3 — públicas
router.get('/', eventoController.listar);

// Dia 11 — categorias distintas (precisa vir antes de "/:id")
router.get('/categorias/listar', eventoController.listarCategorias);

// Dia 12 — estatísticas (públicas, só leitura)
router.get('/estatisticas/categorias', eventoController.contarPorCategoria);
router.get('/estatisticas/meses', eventoController.contarPorMes);

router.get('/:id', eventoController.buscarPorId);

// Dia 4 — protegidas
router.post('/', autenticar, validarEvento, eventoController.criar);
router.put('/:id', autenticar, validarEvento, eventoController.atualizar);

// Dia 5 — protegida
router.delete('/:id', autenticar, eventoController.remover);

module.exports = router;