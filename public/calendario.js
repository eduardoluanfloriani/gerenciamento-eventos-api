const BASE_URL = 'http://localhost:3001';
const API_URL = `${BASE_URL}/eventos`;

const tituloMes = document.getElementById('tituloMes');
const calendarioGrid = document.getElementById('calendarioGrid');
const btnMesAnterior = document.getElementById('btnMesAnterior');
const btnMesProximo = document.getElementById('btnMesProximo');
const legendaItens = document.getElementById('legendaItens');
const mensagemCal = document.getElementById('mensagemCal');

const NOMES_MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const CORES_CATEGORIA = ['#2f6e62', '#e3a72e', '#b23a2e', '#2c4f66', '#7d5ba6', '#c17817', '#3a8c7e', '#a63a52'];

let dataAtual = new Date();
let eventos = [];
let mapaCores = {};

function escapeHtml(texto = '') {
  const div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}

async function carregarEventos() {
  mensagemCal.hidden = false;
  mensagemCal.textContent = 'Carregando eventos…';

  try {
    const resposta = await fetch(`${API_URL}?limit=1000&offset=0`);
    if (!resposta.ok) throw new Error(`status ${resposta.status}`);

    const resultado = await resposta.json();
    eventos = Array.isArray(resultado) ? resultado : resultado.dados;

    mensagemCal.hidden = true;
    montarMapaCores();
    renderizarCalendario();
    renderizarLegenda();
  } catch (erro) {
    mensagemCal.hidden = false;
    mensagemCal.textContent = `Erro: ${erro.message}`;
  }
}

function montarMapaCores() {
  mapaCores = {};
  const categorias = [...new Set(eventos.map((e) => e.categoria || 'Sem categoria'))];
  categorias.forEach((cat, i) => {
    mapaCores[cat] = CORES_CATEGORIA[i % CORES_CATEGORIA.length];
  });
}

function eventosDoDia(ano, mes, dia) {
  return eventos.filter((e) => {
    const d = new Date(e.data_evento);
    return d.getFullYear() === ano && d.getMonth() === mes && d.getDate() === dia;
  });
}

function renderizarCalendario() {
  const ano = dataAtual.getFullYear();
  const mes = dataAtual.getMonth();

  tituloMes.textContent = `${NOMES_MESES[mes]} ${ano}`;

  const primeiroDia = new Date(ano, mes, 1).getDay();
  const diasNoMes = new Date(ano, mes + 1, 0).getDate();
  const hoje = new Date();

  let html = '';

  // Dias da semana
  DIAS_SEMANA.forEach((dia) => {
    html += `<div class="calendario__cabecalho-dia">${dia}</div>`;
  });

  // Espaços vazios
  for (let i = 0; i < primeiroDia; i++) {
    html += '<div class="calendario__celula calendario__celula--vazia"></div>';
  }

  // Dias do mês
  // Dias do mês
for (let dia = 1; dia <= diasNoMes; dia++) {
  const eventosHoje = eventosDoDia(ano, mes, dia);
  const temEvento = eventosHoje.length > 0;
  const ehHoje = hoje.getFullYear() === ano && hoje.getMonth() === mes && hoje.getDate() === dia;

  // Mostra as categorias dos eventos (texto + cor)
  const categoriasHtml = eventosHoje.slice(0, 3).map((e) => {
    const cor = mapaCores[e.categoria || 'Sem categoria'];
    const nomeCat = e.categoria || 'Sem categoria';
    return `<span class="categoria-tag" style="background:${cor}20; border-color:${cor}; color:${cor}">${escapeHtml(nomeCat)}</span>`;
  }).join('');

  const extra = eventosHoje.length > 3 ? `<span class="categoria-extra">+${eventosHoje.length - 3} eventos</span>` : '';

  html += `
    <div class="calendario__celula ${temEvento ? 'tem-evento' : ''} ${ehHoje ? 'hoje' : ''}">
      <span class="calendario__numero">${dia}</span>
      <div class="calendario__categorias">${categoriasHtml}${extra}</div>
      ${temEvento ? `<div class="calendario__tooltip">${eventosHoje.map((e) => `• ${escapeHtml(e.nome)}`).join('<br>')}</div>` : ''}
    </div>
  `;
}

  calendarioGrid.innerHTML = html;
}

function renderizarLegenda() {
  const categorias = Object.keys(mapaCores);
  if (categorias.length === 0) {
    legendaItens.innerHTML = '<p>Nenhum evento.</p>';
    return;
  }
  legendaItens.innerHTML = categorias.map((cat) => `
    <div class="legenda__item">
      <span class="legenda__cor" style="background:${mapaCores[cat]}"></span>
      <span>${cat}</span>
    </div>
  `).join('');
}

btnMesAnterior.addEventListener('click', () => {
  dataAtual.setMonth(dataAtual.getMonth() - 1);
  renderizarCalendario();
});

btnMesProximo.addEventListener('click', () => {
  dataAtual.setMonth(dataAtual.getMonth() + 1);
  renderizarCalendario();
});

carregarEventos();