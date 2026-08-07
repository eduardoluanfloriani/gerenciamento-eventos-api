// =====================================================
// Configuração
// =====================================================
const BASE_URL = 'http://localhost:3001';
const API_URL = `${BASE_URL}/eventos`;
const LOGIN_URL = `${BASE_URL}/auth/login`;

const CHAVE_TOKEN = 'eventos_token';
const CHAVE_USUARIO = 'eventos_usuario';

const LIMITE_PAGINA = 9;

// =====================================================
// Referências do DOM
// =====================================================
const form = document.getElementById('formEvento');
const campoId = document.getElementById('eventoId');
const campoNome = document.getElementById('nome');
const campoData = document.getElementById('data_evento');
const campoLocal = document.getElementById('local');
const campoCategoria = document.getElementById('categoria');
const campoCapacidade = document.getElementById('capacidade');
const campoUsuarioId = document.getElementById('usuario_id');
const campoDescricao = document.getElementById('descricao');

const fichaTitulo = document.getElementById('fichaTitulo');
const fichaModoTag = document.getElementById('fichaModoTag');
const btnSalvar = document.getElementById('btnSalvar');
const btnCancelar = document.getElementById('btnCancelar');
const btnAtualizarLista = document.getElementById('btnAtualizarLista');

const listaEventos = document.getElementById('listaEventos');
const mensagemLista = document.getElementById('mensagemLista');

const statusDot = document.getElementById('statusDot');
const statusTexto = document.getElementById('statusTexto');

const modalFundo = document.getElementById('modalFundo');
const btnModalCancelar = document.getElementById('btnModalCancelar');
const btnModalConfirmar = document.getElementById('btnModalConfirmar');

const toast = document.getElementById('toast');

const painelPrincipal = document.getElementById('painelPrincipal');
const areaUsuario = document.getElementById('areaUsuario');

const loginFundo = document.getElementById('loginFundo');
const formLogin = document.getElementById('formLogin');
const loginEmail = document.getElementById('loginEmail');
const loginSenha = document.getElementById('loginSenha');
const erroLogin = document.getElementById('erro-login');
const btnLoginSubmit = document.getElementById('btnLoginSubmit');

// Dia 11 — filtros e paginação
const campoBusca = document.getElementById('campoBusca');
const selectCategoria = document.getElementById('selectCategoria');
const checkFuturos = document.getElementById('checkFuturos');
const btnCarregarMais = document.getElementById('btnCarregarMais');

let eventoParaExcluir = null;

const estadoFiltros = { busca: '', categoria: '', futuros: false };
let offsetAtual = 0;
let totalEventos = 0;
let eventosAcumulados = [];

// =====================================================
// Sessão / autenticação (Dia 10)
// =====================================================
function obterToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

function obterUsuario() {
  const bruto = localStorage.getItem(CHAVE_USUARIO);
  return bruto ? JSON.parse(bruto) : null;
}

function estaLogado() {
  return Boolean(obterToken());
}

function salvarSessao(token, usuario) {
  localStorage.setItem(CHAVE_TOKEN, token);
  localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
}

function limparSessao() {
  localStorage.removeItem(CHAVE_TOKEN);
  localStorage.removeItem(CHAVE_USUARIO);
}

function headersAutenticados(comJson = true) {
  const headers = {};
  if (comJson) headers['Content-Type'] = 'application/json';
  const token = obterToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

function atualizarAreaUsuario() {
  const usuario = obterUsuario();

  if (estaLogado() && usuario) {
    areaUsuario.innerHTML = `
      <span class="area-usuario__nome">👤 ${escapeHtml(usuario.nome)}</span>
      <button type="button" id="btnLogout" style="
        background: transparent;
        color: #efeae0;
        border: 1.5px solid #e3a72e;
        padding: 6px 14px;
        font-size: 0.8rem;
        border-radius: 3px;
        cursor: pointer;
        font-family: 'Inter', sans-serif;
        font-weight: 600;
        white-space: nowrap;
      ">Sair</button>
    `;
    document.getElementById('btnLogout').addEventListener('click', logout);
  } else {
    areaUsuario.innerHTML = `
      <button type="button" class="botao botao--principal" id="btnAbrirLogin">Entrar</button>
    `;
    document.getElementById('btnAbrirLogin').addEventListener('click', abrirLogin);
  }
}

function abrirLogin() {
  erroLogin.textContent = '';
  loginFundo.hidden = false;
  loginEmail.focus();
}

function fecharLogin() {
  loginFundo.hidden = true;
  formLogin.reset();
  erroLogin.textContent = '';
}

function exigirLogin(mensagem) {
  limparSessao();
  atualizarAreaUsuario();
  painelPrincipal.hidden = true;
  if (mensagem) mostrarToast(mensagem, 'erro');
  abrirLogin();
}

function logout() {
  limparSessao();
  atualizarAreaUsuario();
  sairModoEdicao();
  painelPrincipal.hidden = true;
  mostrarToast('Você saiu do painel.', 'info');
  abrirLogin();
}

async function tratarRespostaAutenticada(resposta) {
  if (resposta.status === 401 || resposta.status === 403) {
    exigirLogin('Sua sessão expirou. Faça login novamente.');
    throw new Error('Não autorizado.');
  }
  return resposta;
}

formLogin.addEventListener('submit', async (evt) => {
  evt.preventDefault();
  erroLogin.textContent = '';

  const email = loginEmail.value.trim();
  const senha = loginSenha.value;

  if (!email || !senha) {
    erroLogin.textContent = 'Informe e-mail e senha.';
    return;
  }

  btnLoginSubmit.disabled = true;
  btnLoginSubmit.textContent = 'Entrando…';

  try {
    const resposta = await fetch(LOGIN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha })
    });

    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
      throw new Error(dados.erro || dados.mensagem || 'E-mail ou senha inválidos.');
    }

    salvarSessao(dados.token, dados.usuario);
    fecharLogin();
    atualizarAreaUsuario();
    painelPrincipal.hidden = false;

    if (dados.usuario?.id) campoUsuarioId.value = dados.usuario.id;

    mostrarToast(`Bem-vindo(a), ${dados.usuario.nome}!`, 'sucesso');
    carregarEventos();
  } catch (erro) {
    erroLogin.textContent = erro.message;
  } finally {
    btnLoginSubmit.disabled = false;
    btnLoginSubmit.textContent = 'Entrar';
  }
});

// =====================================================
// Utilidades — feedback e formatação
// =====================================================
let toastTimeout = null;
function mostrarToast(mensagem, tipo = 'info') {
  clearTimeout(toastTimeout);
  toast.textContent = mensagem;
  toast.className = `toast ${tipo}`;
  toast.hidden = false;
  toastTimeout = setTimeout(() => { toast.hidden = true; }, 3800);
}

const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

function formatarTicketData(dataISO) {
  const d = new Date(dataISO);
  if (isNaN(d.getTime())) return { dia: '--', mes: '---', hora: '--:--' };
  return {
    dia: String(d.getDate()).padStart(2, '0'),
    mes: MESES[d.getMonth()],
    hora: d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  };
}

function formatarDataParaInput(dataISO) {
  const d = new Date(dataISO);
  if (isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function escapeHtml(texto = '') {
  const div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}

function debounce(fn, atraso) {
  let temporizador;
  return (...args) => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => fn(...args), atraso);
  };
}

// =====================================================
// Validação no front-end (Dia 8)
// =====================================================
function limparErros() {
  document.querySelectorAll('.campo__erro').forEach((el) => (el.textContent = ''));
}

function mostrarErro(campo, mensagem) {
  const el = document.getElementById(`erro-${campo}`);
  if (el) el.textContent = mensagem;
}

function validarFormulario() {
  limparErros();
  let valido = true;

  if (!campoNome.value.trim()) {
    mostrarErro('nome', 'Informe o nome do evento.');
    valido = false;
  }

  if (!campoData.value) {
    mostrarErro('data_evento', 'Informe a data e a hora.');
    valido = false;
  }

  if (!campoLocal.value.trim()) {
    mostrarErro('local', 'Informe o local do evento.');
    valido = false;
  }

  if (!campoCategoria.value.trim()) {
    mostrarErro('categoria', 'Informe a categoria.');
    valido = false;
  }

  if (campoCapacidade.value !== '' && Number(campoCapacidade.value) < 0) {
    mostrarErro('capacidade', 'A capacidade não pode ser negativa.');
    valido = false;
  }

  const editando = Boolean(campoId.value);
  if (!editando && !campoUsuarioId.value) {
    mostrarErro('usuario_id', 'Informe o ID do organizador.');
    valido = false;
  }

  return valido;
}

// =====================================================
// Modo do formulário: cadastrar x editar
// =====================================================
function entrarModoEdicao(evento) {
  campoId.value = evento.id;
  campoNome.value = evento.nome || '';
  campoData.value = formatarDataParaInput(evento.data_evento);
  campoLocal.value = evento.local || '';
  campoCategoria.value = evento.categoria || '';
  campoCapacidade.value = evento.capacidade ?? '';
  campoUsuarioId.value = evento.usuario_id ?? '';
  campoDescricao.value = evento.descricao || '';

  fichaTitulo.textContent = 'Editar ficha de evento';
  fichaModoTag.textContent = `#editando-${evento.id}`;
  btnSalvar.textContent = 'Salvar alterações';
  btnCancelar.hidden = false;

  campoUsuarioId.setAttribute('disabled', 'disabled');

  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function sairModoEdicao() {
  form.reset();
  campoId.value = '';
  fichaTitulo.textContent = 'Nova ficha de evento';
  fichaModoTag.textContent = '#novo';
  btnSalvar.textContent = 'Cadastrar evento';
  btnCancelar.hidden = true;
  campoUsuarioId.removeAttribute('disabled');
  limparErros();

  const usuario = obterUsuario();
  if (usuario?.id) campoUsuarioId.value = usuario.id;
}

btnCancelar.addEventListener('click', sairModoEdicao);

// =====================================================
// Dia 11 — categorias para o filtro
// =====================================================
async function carregarCategorias() {
  try {
    const resposta = await fetch(`${API_URL}/categorias/listar`);
    if (!resposta.ok) return;

    const categorias = await resposta.json();
    const valorAtual = selectCategoria.value;

    selectCategoria.innerHTML =
      '<option value="">Todas as categorias</option>' +
      categorias.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');

    selectCategoria.value = valorAtual;
  } catch (erro) {
    // Falha silenciosa: filtro de categoria não é crítico para a página funcionar
    console.warn('Não foi possível carregar categorias:', erro.message);
  }
}

// =====================================================
// Dia 7 → Dia 11 — Listar eventos (busca, filtro, paginação)
// =====================================================
function construirQueryString(offset) {
  const params = new URLSearchParams();
  if (estadoFiltros.busca) params.set('busca', estadoFiltros.busca);
  if (estadoFiltros.categoria) params.set('categoria', estadoFiltros.categoria);
  if (estadoFiltros.futuros) params.set('futuros', 'true');
  params.set('limit', LIMITE_PAGINA);
  params.set('offset', offset);
  return params.toString();
}

async function carregarEventos(reiniciar = true) {
  if (reiniciar) {
    offsetAtual = 0;
    eventosAcumulados = [];
    listaEventos.innerHTML = '';
  }

  mensagemLista.hidden = false;
  mensagemLista.className = 'mensagem-lista';
  mensagemLista.textContent = 'Carregando eventos…';
  btnCarregarMais.hidden = true;

  try {
    const query = construirQueryString(offsetAtual);
    const resposta = await fetch(`${API_URL}?${query}`);

    if (!resposta.ok) {
      throw new Error(`O servidor respondeu com status ${resposta.status}`);
    }

    const resultado = await resposta.json();
    marcarStatus(true);

    const dados = Array.isArray(resultado) ? resultado : resultado.dados;
    const total = Array.isArray(resultado) ? dados.length : resultado.total;

    totalEventos = total;
    eventosAcumulados = reiniciar ? dados : [...eventosAcumulados, ...dados];

    if (eventosAcumulados.length === 0) {
      mensagemLista.hidden = false;
      mensagemLista.className = 'mensagem-lista';
      mensagemLista.textContent = temFiltroAtivo()
        ? 'Nenhum evento encontrado com esses filtros.'
        : 'Nenhum evento cadastrado ainda. Que tal criar o primeiro?';
      listaEventos.innerHTML = '';
      return;
    }

    mensagemLista.hidden = true;
    renderizarEventos(eventosAcumulados);

    btnCarregarMais.hidden = eventosAcumulados.length >= totalEventos;
  } catch (erro) {
    marcarStatus(false);
    mensagemLista.hidden = false;
    mensagemLista.className = 'mensagem-lista erro';
    mensagemLista.textContent = `Não foi possível carregar os eventos: ${erro.message}. Verifique se a API está rodando em ${API_URL}.`;
  }
}

function temFiltroAtivo() {
  return Boolean(estadoFiltros.busca || estadoFiltros.categoria || estadoFiltros.futuros);
}

function renderizarEventos(eventos) {
  const logado = estaLogado();

  listaEventos.innerHTML = eventos.map((evento) => {
    const { dia, mes, hora } = formatarTicketData(evento.data_evento);
    return `
      <li class="ticket" data-id="${evento.id}">
        <div class="ticket__data">
          <span class="ticket__dia">${dia}</span>
          <span class="ticket__mes">${mes}</span>
          <span class="ticket__hora">${hora}</span>
        </div>
        <div class="ticket__corpo">
          <div class="ticket__topo">
            <h3 class="ticket__nome">${escapeHtml(evento.nome)}</h3>
            <span class="ticket__categoria">${escapeHtml(evento.categoria)}</span>
          </div>
          <p class="ticket__meta">📍 ${escapeHtml(evento.local)} · 👥 capacidade ${evento.capacidade ?? 0}</p>
          ${evento.descricao ? `<p class="ticket__descricao">${escapeHtml(evento.descricao)}</p>` : ''}
        </div>
        ${logado ? `
        <div class="ticket__acoes">
          <button type="button" class="icone-btn" title="Editar" data-acao="editar" data-id="${evento.id}">✎</button>
          <button type="button" class="icone-btn icone-btn--perigo" title="Excluir" data-acao="excluir" data-id="${evento.id}">🗑</button>
        </div>` : ''}
      </li>
    `;
  }).join('');
}

function marcarStatus(conectado) {
  statusDot.className = `status-dot ${conectado ? 'ok' : 'erro'}`;
  statusTexto.textContent = conectado ? 'API conectada' : 'API indisponível';
}

// Eventos dos filtros
const dispararBuscaComAtraso = debounce(() => {
  estadoFiltros.busca = campoBusca.value.trim();
  carregarEventos(true);
}, 400);

campoBusca.addEventListener('input', dispararBuscaComAtraso);

selectCategoria.addEventListener('change', () => {
  estadoFiltros.categoria = selectCategoria.value;
  carregarEventos(true);
});

checkFuturos.addEventListener('change', () => {
  estadoFiltros.futuros = checkFuturos.checked;
  carregarEventos(true);
});

btnCarregarMais.addEventListener('click', () => {
  offsetAtual += LIMITE_PAGINA;
  carregarEventos(false);
});

listaEventos.addEventListener('click', async (evt) => {
  const botao = evt.target.closest('button[data-acao]');
  if (!botao) return;

  if (!estaLogado()) {
    exigirLogin('Faça login para editar ou excluir eventos.');
    return;
  }

  const id = botao.dataset.id;

  if (botao.dataset.acao === 'editar') {
    await consultarEvento(id);
  }

  if (botao.dataset.acao === 'excluir') {
    abrirModalExclusao(id);
  }
});

// =====================================================
// Dia 7 — Consultar evento por id
// =====================================================
async function consultarEvento(id) {
  try {
    const resposta = await fetch(`${API_URL}/${id}`);

    if (resposta.status === 404) {
      mostrarToast('Esse evento não existe mais. Atualizando a lista…', 'erro');
      carregarEventos();
      return;
    }

    if (!resposta.ok) throw new Error(`status ${resposta.status}`);

    const evento = await resposta.json();
    entrarModoEdicao(evento);
  } catch (erro) {
    mostrarToast(`Não foi possível carregar o evento: ${erro.message}`, 'erro');
  }
}

// =====================================================
// Dia 8 — Cadastrar / editar (POST e PUT) — protegidas
// =====================================================
form.addEventListener('submit', async (evt) => {
  evt.preventDefault();

  if (!estaLogado()) {
    exigirLogin('Faça login para cadastrar ou editar eventos.');
    return;
  }

  if (!validarFormulario()) {
    mostrarToast('Confira os campos destacados no formulário.', 'erro');
    return;
  }

  const editando = Boolean(campoId.value);

  const corpo = {
    nome: campoNome.value.trim(),
    data_evento: campoData.value.replace('T', ' ') + ':00',
    local: campoLocal.value.trim(),
    categoria: campoCategoria.value.trim(),
    capacidade: campoCapacidade.value === '' ? 0 : Number(campoCapacidade.value),
    descricao: campoDescricao.value.trim() || null
  };

  if (!editando) {
    corpo.usuario_id = Number(campoUsuarioId.value);
  }

  btnSalvar.disabled = true;
  const textoOriginalBotao = btnSalvar.textContent;
  btnSalvar.textContent = editando ? 'Salvando…' : 'Cadastrando…';

  try {
    const resposta = await fetch(editando ? `${API_URL}/${campoId.value}` : API_URL, {
      method: editando ? 'PUT' : 'POST',
      headers: headersAutenticados(),
      body: JSON.stringify(corpo)
    });

    await tratarRespostaAutenticada(resposta);

    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
      const detalhes = Array.isArray(dados.detalhes) ? dados.detalhes.join(' ') : '';
      throw new Error(dados.erro ? `${dados.erro} ${detalhes}` : `status ${resposta.status}`);
    }

    mostrarToast(editando ? 'Evento atualizado com sucesso.' : 'Evento cadastrado com sucesso.', 'sucesso');
    sairModoEdicao();
    carregarEventos();
    carregarCategorias();
  } catch (erro) {
    if (erro.message !== 'Não autorizado.') {
      mostrarToast(`Não foi possível salvar: ${erro.message}`, 'erro');
    }
  } finally {
    btnSalvar.disabled = false;
    btnSalvar.textContent = textoOriginalBotao;
  }
});

// =====================================================
// Dia 9 — Excluir (DELETE) — protegida
// =====================================================
function abrirModalExclusao(id) {
  eventoParaExcluir = id;
  modalFundo.hidden = false;
}

function fecharModal() {
  eventoParaExcluir = null;
  modalFundo.hidden = true;
}

btnModalCancelar.addEventListener('click', fecharModal);
modalFundo.addEventListener('click', (evt) => {
  if (evt.target === modalFundo) fecharModal();
});
document.addEventListener('keydown', (evt) => {
  if (evt.key === 'Escape' && !modalFundo.hidden) fecharModal();
});

btnModalConfirmar.addEventListener('click', async () => {
  if (!eventoParaExcluir) return;
  const id = eventoParaExcluir;

  btnModalConfirmar.disabled = true;
  btnModalConfirmar.textContent = 'Excluindo…';

  try {
    const resposta = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: headersAutenticados(false)
    });

    await tratarRespostaAutenticada(resposta);

    if (resposta.status === 404) {
      mostrarToast('Esse evento já havia sido removido.', 'erro');
    } else if (!resposta.ok) {
      const dados = await resposta.json().catch(() => ({}));
      throw new Error(dados.erro || `status ${resposta.status}`);
    } else {
      mostrarToast('Evento excluído.', 'sucesso');
    }

    if (campoId.value === String(id)) sairModoEdicao();

    fecharModal();
    carregarEventos();
  } catch (erro) {
    if (erro.message !== 'Não autorizado.') {
      mostrarToast(`Não foi possível excluir: ${erro.message}`, 'erro');
    }
    fecharModal();
  } finally {
    btnModalConfirmar.disabled = false;
    btnModalConfirmar.textContent = 'Excluir evento';
  }
});

// =====================================================
// Inicialização
// =====================================================
btnAtualizarLista.addEventListener('click', () => carregarEventos(true));

function iniciar() {
  atualizarAreaUsuario();

  if (estaLogado()) {
    // Usuário já logado: mostra o painel, esconde o login
    painelPrincipal.hidden = false;
    loginFundo.hidden = true;

    const usuario = obterUsuario();
    if (usuario?.id) campoUsuarioId.value = usuario.id;
  } else {
    // Usuário não logado: esconde o painel, mostra o login
    painelPrincipal.hidden = true;
    loginFundo.hidden = false;
    loginEmail.focus();
  }

  carregarCategorias();
  carregarEventos();
}


iniciar();