/**
 * dashboard.js — Dados e interações da tela de Dashboard
 *
 * Funcionalidades:
 * - Carrega os dados da API (GET /api/dashboard) e preenche indicadores,
 *   gráficos de barras, demandas recentes e demandas que exigem atenção
 * - Exibe aviso com opção de tentar novamente quando a API não responde
 * - Botão "Nova demanda": redirecionamento para tela de cadastro
 * - Linhas da tabela de demandas recentes: abrem os detalhes da demanda
 *
 * Autor: Marcelo França Michelino de Oliveira
 */

document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // Configuração
  // ============================================================
  const API_BASE_URL = 'http://localhost:3000';

  const ROTULO_STATUS = {
    aberta: 'Aberta',
    andamento: 'Em andamento',
    revisao: 'Em revisão',
    concluida: 'Concluída',
    cancelada: 'Cancelada',
  };

  const ROTULO_PRIORIDADE = {
    critica: 'Crítica',
    alta: 'Alta',
    media: 'Média',
    baixa: 'Baixa',
  };

  const ROTULO_TIPO = {
    tarefa: 'Tarefa',
    defeito: 'Defeito',
    melhoria: 'Melhoria',
    documentacao: 'Documentação',
  };

  // ============================================================
  // Referências dos elementos
  // ============================================================
  const btnNovaDemanda = document.getElementById('btn-nova-demanda');
  const btnTentarNovamente = document.getElementById('btn-tentar-novamente');
  const avisoErro = document.getElementById('dashboard-erro');

  const statTotal = document.getElementById('stat-total');
  const statAndamento = document.getElementById('stat-andamento');
  const statRevisao = document.getElementById('stat-revisao');
  const statConcluida = document.getElementById('stat-concluida');
  const statCriticas = document.getElementById('stat-criticas');

  const listaStatus = document.getElementById('lista-status');
  const listaTipo = document.getElementById('lista-tipo');
  const tabelaRecentes = document.getElementById('tabela-recentes');
  const listaAtencao = document.getElementById('lista-atencao');

  const contadorStatus = document.getElementById('count-status');
  const contadorTipo = document.getElementById('count-tipo');
  const contadorAtencao = document.getElementById('count-atencao');

  // ============================================================
  // Utilitários
  // ============================================================

  /**
   * Cria um elemento com classe e texto opcionais.
   * O texto é inserido com textContent, nunca como HTML.
   */
  function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  /**
   * Cria um badge no padrão do design system (ponto colorido + rótulo).
   */
  function criarBadge(classe, texto) {
    const badge = criarElemento('span', 'badge ' + classe);
    badge.appendChild(criarElemento('span', 'dot'));
    badge.appendChild(document.createTextNode(texto));
    return badge;
  }

  /**
   * Converte AAAA-MM-DD em DD/MM/AAAA (ou DD/MM quando curto = true).
   * Valor vazio vira "—".
   */
  function formatarData(iso, curto = false) {
    if (!iso) return '—';
    const [ano, mes, dia] = iso.split('-');
    return curto ? `${dia}/${mes}` : `${dia}/${mes}/${ano}`;
  }

  function formatarQuantidade(quantidade) {
    return quantidade === 1 ? '1 demanda' : `${quantidade} demandas`;
  }

  function mensagemDeEstado(texto) {
    return criarElemento('li', 'state-msg', texto);
  }

  // ============================================================
  // Renderização
  // ============================================================

  function renderizarResumo(resumo) {
    statTotal.textContent = resumo.total;
    statAndamento.textContent = resumo.emAndamento;
    statRevisao.textContent = resumo.emRevisao;
    statConcluida.textContent = resumo.concluidas;
    statCriticas.textContent = resumo.criticasEmAberto;
  }

  /**
   * Monta um gráfico de barras a partir de uma distribuição.
   * Para status, cada linha ganha o ponto e a barra na cor do status.
   */
  function renderizarBarras(lista, itens, rotulos, classeStatus) {
    lista.replaceChildren();

    itens.forEach((item) => {
      const rotulo = rotulos[item.chave] || item.chave;
      const percentualTexto = String(item.percentual).replace('.', ',');

      const linha = criarElemento('li', 'bar-row');
      linha.title = `${rotulo}: ${formatarQuantidade(item.quantidade)} (${percentualTexto}%)`;

      const legenda = criarElemento('span', 'bar-label');
      if (classeStatus) legenda.appendChild(criarElemento('span', 'dot dot-' + item.chave));
      legenda.appendChild(document.createTextNode(rotulo));

      const trilha = criarElemento('span', 'bar-track');
      const barra = criarElemento('span', 'bar-fill ' + (classeStatus ? 'bar-' + item.chave : 'bar-tipo'));
      barra.style.setProperty('--pct', item.percentual + '%');
      trilha.appendChild(barra);

      const valor = criarElemento('span', 'bar-value', String(item.quantidade) + ' ');
      valor.appendChild(criarElemento('span', 'bar-pct', Math.round(item.percentual) + '%'));

      linha.append(legenda, trilha, valor);
      lista.appendChild(linha);
    });
  }

  function renderizarRecentes(demandas) {
    tabelaRecentes.replaceChildren();

    if (demandas.length === 0) {
      const linha = criarElemento('tr');
      const celula = criarElemento('td', 'state-msg', 'Nenhuma demanda cadastrada.');
      celula.colSpan = 6;
      linha.appendChild(celula);
      tabelaRecentes.appendChild(linha);
      return;
    }

    demandas.forEach((demanda) => {
      const destino = 'demanda-detalhes.html?id=' + encodeURIComponent(demanda.id);
      const linha = criarElemento('tr');
      linha.dataset.href = destino;

      const celulaId = criarElemento('td', 'id-cell', demanda.id);

      const celulaTitulo = criarElemento('td', 'title-cell');
      const link = criarElemento('a', '', demanda.titulo);
      link.href = destino;
      celulaTitulo.appendChild(link);

      const celulaPrioridade = criarElemento('td');
      celulaPrioridade.appendChild(
        criarBadge('badge-p-' + demanda.prioridade, ROTULO_PRIORIDADE[demanda.prioridade])
      );

      const celulaStatus = criarElemento('td');
      celulaStatus.appendChild(
        criarBadge('badge-' + demanda.status, ROTULO_STATUS[demanda.status])
      );

      const celulaResponsavel = criarElemento('td', 'col-responsavel', demanda.responsavel || '—');
      const celulaPrazo = criarElemento('td', 'mono col-prazo', formatarData(demanda.prazo));

      linha.append(celulaId, celulaTitulo, celulaPrioridade, celulaStatus, celulaResponsavel, celulaPrazo);
      tabelaRecentes.appendChild(linha);
    });
  }

  function renderizarAtencao(demandas) {
    listaAtencao.replaceChildren();

    if (demandas.length === 0) {
      listaAtencao.appendChild(mensagemDeEstado('Nenhuma demanda exige atenção.'));
      return;
    }

    demandas.forEach((demanda) => {
      const item = criarElemento('li');

      const link = criarElemento('a', 'attention-item');
      link.href = 'demanda-detalhes.html?id=' + encodeURIComponent(demanda.id);

      const topo = criarElemento('div', 'attention-top');
      topo.append(
        criarElemento('span', 'attention-id', demanda.id),
        criarBadge('badge-p-' + demanda.prioridade, ROTULO_PRIORIDADE[demanda.prioridade])
      );

      const titulo = criarElemento('div', 'attention-title', demanda.titulo);

      const meta = criarElemento('div', 'attention-meta');
      meta.append(
        criarElemento('span', '', demanda.responsavel || 'Não atribuído'),
        criarElemento('span', 'mono', 'Prazo: ' + formatarData(demanda.prazo, true))
      );

      link.append(topo, titulo, meta);
      item.appendChild(link);
      listaAtencao.appendChild(item);
    });
  }

  function renderizarDashboard(dados) {
    renderizarResumo(dados.resumo);

    renderizarBarras(listaStatus, dados.porStatus, ROTULO_STATUS, true);
    renderizarBarras(listaTipo, dados.porTipo, ROTULO_TIPO, false);
    contadorStatus.textContent = dados.resumo.total + ' no total';
    contadorTipo.textContent = dados.resumo.total + ' no total';

    renderizarRecentes(dados.recentes);

    renderizarAtencao(dados.atencao);
    contadorAtencao.textContent = dados.atencao.length;
  }

  /**
   * Mostra "Carregando…" nas áreas que dependem da API.
   */
  function mostrarCarregando() {
    listaStatus.replaceChildren(mensagemDeEstado('Carregando…'));
    listaTipo.replaceChildren(mensagemDeEstado('Carregando…'));
    listaAtencao.replaceChildren(mensagemDeEstado('Carregando…'));

    const linha = criarElemento('tr');
    const celula = criarElemento('td', 'state-msg', 'Carregando…');
    celula.colSpan = 6;
    linha.appendChild(celula);
    tabelaRecentes.replaceChildren(linha);
  }

  /**
   * Mostra o aviso de erro e limpa as áreas que ficariam com dados incompletos.
   */
  function mostrarErro() {
    avisoErro.hidden = false;

    listaStatus.replaceChildren(mensagemDeEstado('Dados indisponíveis.'));
    listaTipo.replaceChildren(mensagemDeEstado('Dados indisponíveis.'));
    listaAtencao.replaceChildren(mensagemDeEstado('Dados indisponíveis.'));

    const linha = criarElemento('tr');
    const celula = criarElemento('td', 'state-msg', 'Dados indisponíveis.');
    celula.colSpan = 6;
    linha.appendChild(celula);
    tabelaRecentes.replaceChildren(linha);
  }

  // ============================================================
  // Carregamento dos dados — chamada à API
  // ============================================================

  async function carregarDashboard() {
    avisoErro.hidden = true;
    mostrarCarregando();

    try {
      const resposta = await fetch(API_BASE_URL + '/api/dashboard');

      if (!resposta.ok) {
        throw new Error('Resposta inesperada da API: ' + resposta.status);
      }

      const dados = await resposta.json();
      renderizarDashboard(dados);
    } catch (erro) {
      console.error('Erro ao carregar o dashboard:', erro);
      mostrarErro();
    }
  }

  // ============================================================
  // Botão "Nova demanda" — redireciona para o cadastro
  // ============================================================
  if (btnNovaDemanda) {
    btnNovaDemanda.addEventListener('click', () => {
      window.location.href = 'demanda-cadastro.html';
    });
  }

  // ============================================================
  // Botão "Tentar novamente" — repete a chamada à API
  // ============================================================
  if (btnTentarNovamente) {
    btnTentarNovamente.addEventListener('click', carregarDashboard);
  }

  // ============================================================
  // Tabela — clique em uma linha abre os detalhes da demanda
  // (as linhas são criadas dinamicamente, por isso o evento fica no tbody)
  // ============================================================
  tabelaRecentes.addEventListener('click', (evento) => {
    const linha = evento.target.closest('tr[data-href]');
    if (linha) {
      window.location.href = linha.dataset.href;
    }
  });

  carregarDashboard();

});
