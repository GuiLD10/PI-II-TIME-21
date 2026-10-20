/**
 * dashboard.js — Dados e interações da tela de Dashboard
 *
 * Funcionalidades:
 * - Carrega os dados da API (GET /api/dashboard) e preenche indicadores,
 *   gráficos de barras, demandas recentes e demandas que exigem atenção
 * - Exibe aviso com opção de tentar novamente quando a API não responde
 * - Barras de status e tipo: abrem a listagem de demandas já filtrada
 * - Busca do topo: Enter abre a listagem de demandas com a busca aplicada
 * - Botão "Nova demanda": redirecionamento para tela de cadastro
 * - Linhas da tabela de demandas recentes: abrem os detalhes da demanda
 *
 * Usa as funções compartilhadas de js/api.js (requisição, badges, datas e rótulos).
 *
 * Autor: Marcelo França Michelino de Oliveira
 */

document.addEventListener('DOMContentLoaded', () => {
  const { requisitar, elemento, badge, data, rotulos } = window.DemandasAPI;

  // ============================================================
  // Referências dos elementos
  // ============================================================
  const btnNovaDemanda = document.getElementById('btn-nova-demanda');
  const btnTentarNovamente = document.getElementById('btn-tentar-novamente');
  const avisoErro = document.getElementById('dashboard-erro');
  const buscaGlobal = document.getElementById('global-search');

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

  function formatarQuantidade(quantidade) {
    return quantidade === 1 ? '1 demanda' : `${quantidade} demandas`;
  }

  function mensagemDeEstado(texto) {
    return elemento('li', 'state-msg', texto);
  }

  function linhaDeEstado(texto) {
    const linha = elemento('tr');
    const celula = elemento('td', 'state-msg', texto);
    celula.colSpan = 6;
    linha.appendChild(celula);
    return linha;
  }

  function detalhesDa(demanda) {
    return 'demanda-detalhes.html?id=' + encodeURIComponent(demanda.id);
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
   * Cada linha é um link para a listagem filtrada pelo campo (status ou tipo).
   * Para status, cada linha ganha o ponto e a barra na cor do status.
   */
  function renderizarBarras(lista, itens, campo) {
    const ehStatus = campo === 'status';
    lista.replaceChildren();

    itens.forEach((item) => {
      const rotulo = rotulos[campo][item.chave] || item.chave;
      const percentualTexto = String(item.percentual).replace('.', ',');

      const linha = elemento('a', 'bar-row');
      linha.href = 'demandas.html?' + new URLSearchParams({ [campo]: item.chave });
      linha.title = `${rotulo}: ${formatarQuantidade(item.quantidade)} (${percentualTexto}%) — ver na listagem`;

      const legenda = elemento('span', 'bar-label');
      if (ehStatus) legenda.appendChild(elemento('span', 'dot dot-' + item.chave));
      legenda.appendChild(document.createTextNode(rotulo));

      const trilha = elemento('span', 'bar-track');
      const barra = elemento('span', 'bar-fill ' + (ehStatus ? 'bar-' + item.chave : 'bar-tipo'));
      barra.style.setProperty('--pct', item.percentual + '%');
      trilha.appendChild(barra);

      const valor = elemento('span', 'bar-value', String(item.quantidade) + ' ');
      valor.appendChild(elemento('span', 'bar-pct', Math.round(item.percentual) + '%'));

      linha.append(legenda, trilha, valor);
      const itemLista = elemento('li');
      itemLista.appendChild(linha);
      lista.appendChild(itemLista);
    });
  }

  function renderizarRecentes(demandas) {
    if (demandas.length === 0) {
      tabelaRecentes.replaceChildren(linhaDeEstado('Nenhuma demanda cadastrada.'));
      return;
    }

    tabelaRecentes.replaceChildren();

    demandas.forEach((demanda) => {
      const destino = detalhesDa(demanda);
      const linha = elemento('tr');
      linha.dataset.href = destino;

      const celulaId = elemento('td', 'id-cell', demanda.id);

      const celulaTitulo = elemento('td', 'title-cell');
      const link = elemento('a', '', demanda.titulo);
      link.href = destino;
      celulaTitulo.appendChild(link);

      const celulaPrioridade = elemento('td');
      celulaPrioridade.appendChild(
        badge('badge-p-' + demanda.prioridade, rotulos.prioridade[demanda.prioridade])
      );

      const celulaStatus = elemento('td');
      celulaStatus.appendChild(
        badge('badge-' + demanda.status, rotulos.status[demanda.status])
      );

      const celulaResponsavel = elemento('td', 'col-responsavel', demanda.responsavel || '—');
      const celulaPrazo = elemento('td', 'mono col-prazo', data(demanda.prazo));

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
      const item = elemento('li');

      const link = elemento('a', 'attention-item');
      link.href = detalhesDa(demanda);

      const topo = elemento('div', 'attention-top');
      topo.append(
        elemento('span', 'attention-id', demanda.id),
        badge('badge-p-' + demanda.prioridade, rotulos.prioridade[demanda.prioridade])
      );

      const titulo = elemento('div', 'attention-title', demanda.titulo);

      // Prazo curto (DD/MM): o espaço do cartão é pequeno
      const meta = elemento('div', 'attention-meta');
      meta.append(
        elemento('span', '', demanda.responsavel || 'Não atribuído'),
        elemento('span', 'mono', 'Prazo: ' + data(demanda.prazo).slice(0, 5))
      );

      link.append(topo, titulo, meta);
      item.appendChild(link);
      listaAtencao.appendChild(item);
    });
  }

  function renderizarDashboard(dados) {
    renderizarResumo(dados.resumo);

    renderizarBarras(listaStatus, dados.porStatus, 'status');
    renderizarBarras(listaTipo, dados.porTipo, 'tipo');
    contadorStatus.textContent = dados.resumo.total + ' no total';
    contadorTipo.textContent = dados.resumo.total + ' no total';

    renderizarRecentes(dados.recentes);

    renderizarAtencao(dados.atencao);
    contadorAtencao.textContent = dados.atencao.length;
  }

  /**
   * Mostra uma mesma mensagem em todas as áreas que dependem da API.
   */
  function mostrarEstado(texto) {
    listaStatus.replaceChildren(mensagemDeEstado(texto));
    listaTipo.replaceChildren(mensagemDeEstado(texto));
    listaAtencao.replaceChildren(mensagemDeEstado(texto));
    tabelaRecentes.replaceChildren(linhaDeEstado(texto));
  }

  // ============================================================
  // Carregamento dos dados — chamada à API
  // ============================================================

  async function carregarDashboard() {
    avisoErro.hidden = true;
    mostrarEstado('Carregando…');

    try {
      const dados = await requisitar('/api/dashboard');
      renderizarDashboard(dados);
    } catch (erro) {
      console.error('Erro ao carregar o dashboard:', erro);
      avisoErro.hidden = false;
      mostrarEstado('Dados indisponíveis.');
    }
  }

  // ============================================================
  // Busca do topo — Enter abre a listagem de demandas com a busca
  // ============================================================
  if (buscaGlobal) {
    buscaGlobal.addEventListener('keydown', (evento) => {
      if (evento.key !== 'Enter') return;
      const termo = buscaGlobal.value.trim();
      window.location.href = termo
        ? 'demandas.html?' + new URLSearchParams({ busca: termo })
        : 'demandas.html';
    });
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
