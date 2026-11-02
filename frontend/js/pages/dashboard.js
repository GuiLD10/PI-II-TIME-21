/**
 * dashboard.js — Dados e interações da tela de Dashboard
 *
 * Funcionalidades:
 * - Carrega os dados da API (GET /api/dashboard) e preenche os indicadores
 *   (com atrasadas e prazos dos próximos 7 dias), as demandas que exigem atenção,
 *   os próximos prazos, a carga por responsável, a situação por projeto e os
 *   gráficos de status e tipo
 * - Exibe aviso com opção de tentar novamente quando a API não responde
 * - Barras e projetos: abrem a listagem de demandas já filtrada
 * - Busca do topo: Enter abre a listagem de demandas com a busca aplicada
 * - Botão "Nova demanda": redirecionamento para tela de cadastro
 * - Linhas da tabela de próximos prazos: abrem os detalhes da demanda
 *
 * Usa as funções compartilhadas de js/api.js (requisição, badges, datas e rótulos).
 *
 * Autor: Marcelo França Michelino de Oliveira
 */

document.addEventListener('DOMContentLoaded', () => {
  const { requisitar, elemento, badge, data, rotulos } = window.DemandasAPI;

  // Prazo dentro desta quantidade de dias aparece em laranja ("vence em breve")
  const DIAS_VENCE_EM_BREVE = 7;

  // ============================================================
  // Referências dos elementos
  // ============================================================
  const btnNovaDemanda = document.getElementById('btn-nova-demanda');
  const btnTentarNovamente = document.getElementById('btn-tentar-novamente');
  const avisoErro = document.getElementById('dashboard-erro');
  const buscaGlobal = document.getElementById('global-search');

  const statTotal = document.getElementById('stat-total');
  const statAberto = document.getElementById('stat-aberto');
  const statAtrasadas = document.getElementById('stat-atrasadas');
  const statBreve = document.getElementById('stat-breve');
  const statCriticas = document.getElementById('stat-criticas');
  const statConcluida = document.getElementById('stat-concluida');
  const cardAtrasadas = document.getElementById('card-atrasadas');
  const cardBreve = document.getElementById('card-breve');

  const listaAtencao = document.getElementById('lista-atencao');
  const tabelaPrazos = document.getElementById('tabela-prazos');
  const listaResponsavel = document.getElementById('lista-responsavel');
  const listaProjetos = document.getElementById('lista-projetos');
  const listaStatus = document.getElementById('lista-status');
  const listaTipo = document.getElementById('lista-tipo');
  const listaPrioridade = document.getElementById('lista-prioridade');

  const contadorAtencao = document.getElementById('count-atencao');
  const contadorResponsavel = document.getElementById('count-responsavel');
  const contadorProjetos = document.getElementById('count-projetos');
  const contadorStatus = document.getElementById('count-status');
  const contadorTipo = document.getElementById('count-tipo');
  const contadorPrioridade = document.getElementById('count-prioridade');

  // ============================================================
  // Utilitários
  // ============================================================

  function plural(quantidade, singular, plural) {
    return `${quantidade} ${quantidade === 1 ? singular : plural}`;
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

  function listagemCom(filtros) {
    return 'demandas.html?' + new URLSearchParams(filtros);
  }

  /**
   * Texto e cor da situação do prazo a partir dos dias que faltam
   * (negativo = atrasada, 0 = vence hoje, null = sem prazo).
   */
  function situacaoDoPrazo(dias) {
    if (dias === null) return { texto: 'Sem prazo', classe: 'prazo-sem' };
    if (dias < 0) return { texto: 'Atrasada há ' + plural(-dias, 'dia', 'dias'), classe: 'prazo-atrasado' };
    if (dias === 0) return { texto: 'Vence hoje', classe: 'prazo-breve' };
    if (dias === 1) return { texto: 'Vence amanhã', classe: 'prazo-breve' };
    const classe = dias <= DIAS_VENCE_EM_BREVE ? 'prazo-breve' : 'prazo-ok';
    return { texto: `Vence em ${dias} dias`, classe };
  }

  function etiquetaDoPrazo(dias) {
    const situacao = situacaoDoPrazo(dias);
    return elemento('span', 'prazo-tag ' + situacao.classe, situacao.texto);
  }

  // ============================================================
  // Renderização
  // ============================================================

  function renderizarResumo(resumo) {
    statTotal.textContent = resumo.total;
    statAberto.textContent = resumo.emAberto;
    statAtrasadas.textContent = resumo.atrasadas;
    statBreve.textContent = resumo.vencemEmBreve;
    statCriticas.textContent = resumo.criticasEmAberto;
    statConcluida.textContent = resumo.concluidas;

    // Os cards de prazo só ganham destaque quando há algo a resolver
    cardAtrasadas.classList.toggle('stat-alerta', resumo.atrasadas > 0);
    cardBreve.classList.toggle('stat-aviso', resumo.vencemEmBreve > 0);
  }

  function renderizarAtencao(demandas) {
    contadorAtencao.textContent = demandas.length;

    if (demandas.length === 0) {
      listaAtencao.replaceChildren(mensagemDeEstado('Nenhuma demanda exige atenção.'));
      return;
    }

    listaAtencao.replaceChildren();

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
      const prazo = elemento('span', 'attention-prazo');
      if (demanda.prazo) prazo.appendChild(elemento('span', 'mono', data(demanda.prazo).slice(0, 5)));
      prazo.appendChild(etiquetaDoPrazo(demanda.diasParaPrazo));

      const meta = elemento('div', 'attention-meta');
      meta.append(elemento('span', '', demanda.responsavel || 'Não atribuído'), prazo);

      link.append(topo, titulo, meta);
      item.appendChild(link);
      listaAtencao.appendChild(item);
    });
  }

  function renderizarProximosPrazos(demandas) {
    if (demandas.length === 0) {
      tabelaPrazos.replaceChildren(linhaDeEstado('Nenhum prazo pela frente. As demandas com prazo vencido estão em “Exigem atenção”.'));
      return;
    }

    tabelaPrazos.replaceChildren();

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

      const celulaResponsavel = elemento('td', 'col-responsavel', demanda.responsavel || '—');
      const celulaPrazo = elemento('td', 'mono col-prazo', data(demanda.prazo));

      const celulaSituacao = elemento('td');
      celulaSituacao.appendChild(etiquetaDoPrazo(demanda.diasParaPrazo));

      linha.append(celulaId, celulaTitulo, celulaPrioridade, celulaResponsavel, celulaPrazo, celulaSituacao);
      tabelaPrazos.appendChild(linha);
    });
  }

  /**
   * Barras empilhadas de demandas em aberto por pessoa: a parte em dia em azul
   * e a atrasada em vermelho. A pessoa mais carregada ocupa a barra inteira.
   */
  function renderizarCarga(cargas) {
    contadorResponsavel.textContent = plural(cargas.filter((c) => c.responsavel).length, 'pessoa', 'pessoas');

    if (cargas.length === 0) {
      listaResponsavel.replaceChildren(mensagemDeEstado('Nenhuma demanda em aberto.'));
      return;
    }

    listaResponsavel.replaceChildren();
    const maior = Math.max(...cargas.map((c) => c.emAberto));

    cargas.forEach((carga) => {
      const nome = carga.responsavel || 'Sem responsável';
      const emDia = carga.emAberto - carga.atrasadas;

      const linha = elemento('a', 'bar-row');
      linha.href = listagemCom({ responsavel: carga.responsavel || 'nao-atribuido' });
      linha.title = `${nome}: ${plural(carga.emAberto, 'demanda em aberto', 'demandas em aberto')}`
        + `, ${plural(carga.atrasadas, 'atrasada', 'atrasadas')} — ver na listagem`;

      const legenda = elemento('span', 'bar-label' + (carga.responsavel ? '' : ' bar-label-vazio'), nome);

      const trilha = elemento('span', 'bar-track bar-track-empilhada');
      const parteEmDia = elemento('span', 'bar-fill bar-em-dia');
      parteEmDia.style.setProperty('--pct', (emDia / maior) * 100 + '%');
      const parteAtrasada = elemento('span', 'bar-fill bar-atrasada');
      parteAtrasada.style.setProperty('--pct', (carga.atrasadas / maior) * 100 + '%');
      trilha.append(parteEmDia, parteAtrasada);

      const valor = elemento('span', 'bar-value', String(carga.emAberto));
      if (carga.atrasadas > 0) valor.appendChild(elemento('span', 'bar-pct bar-pct-atrasada', `· ${carga.atrasadas} atr.`));

      linha.append(legenda, trilha, valor);
      const item = elemento('li');
      item.appendChild(linha);
      listaResponsavel.appendChild(item);
    });
  }

  function renderizarProjetos(projetos) {
    contadorProjetos.textContent = plural(projetos.length, 'projeto', 'projetos');

    if (projetos.length === 0) {
      listaProjetos.replaceChildren(mensagemDeEstado('Nenhum projeto cadastrado.'));
      return;
    }

    listaProjetos.replaceChildren();

    projetos.forEach((projeto) => {
      const link = elemento('a', 'project-item');
      link.href = listagemCom({ projeto: projeto.id });
      link.title = `${projeto.nome} — ver demandas na listagem`;

      const topo = elemento('div', 'project-top');
      topo.append(
        elemento('span', 'project-name', projeto.nome),
        elemento('span', 'project-pct', String(projeto.percentualConcluido).replace('.', ',') + '% concluído')
      );

      const trilha = elemento('span', 'bar-track');
      const barra = elemento('span', 'bar-fill bar-concluida');
      barra.style.setProperty('--pct', projeto.percentualConcluido + '%');
      trilha.appendChild(barra);

      const numeros = elemento('div', 'project-meta');
      numeros.append(
        elemento('span', '', plural(projeto.emAberto, 'em aberto', 'em aberto')),
        elemento('span', projeto.atrasadas > 0 ? 'project-atrasadas' : '', plural(projeto.atrasadas, 'atrasada', 'atrasadas')),
        elemento('span', '', plural(projeto.concluidas, 'concluída', 'concluídas'))
      );

      link.append(topo, trilha, numeros);
      const item = elemento('li');
      item.appendChild(link);
      listaProjetos.appendChild(item);
    });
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
      linha.href = listagemCom({ [campo]: item.chave });
      linha.title = `${rotulo}: ${plural(item.quantidade, 'demanda', 'demandas')} (${percentualTexto}%) — ver na listagem`;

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

  function renderizarDashboard(dados) {
    renderizarResumo(dados.resumo);
    renderizarAtencao(dados.atencao);
    renderizarProximosPrazos(dados.proximosPrazos);
    renderizarCarga(dados.porResponsavel);
    renderizarProjetos(dados.porProjeto);

    renderizarBarras(listaStatus, dados.porStatus, 'status');
    renderizarBarras(listaTipo, dados.porTipo, 'tipo');
    renderizarBarras(listaPrioridade, dados.porPrioridade, 'prioridade');
    contadorStatus.textContent = dados.resumo.total + ' no total';
    contadorTipo.textContent = dados.resumo.total + ' no total';
    contadorPrioridade.textContent = dados.resumo.total + ' no total';
  }

  /**
   * Mostra uma mesma mensagem em todas as áreas que dependem da API.
   */
  function mostrarEstado(texto) {
    [listaAtencao, listaResponsavel, listaProjetos, listaStatus, listaTipo, listaPrioridade]
      .forEach((lista) => lista.replaceChildren(mensagemDeEstado(texto)));
    tabelaPrazos.replaceChildren(linhaDeEstado(texto));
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
      window.location.href = termo ? listagemCom({ busca: termo }) : 'demandas.html';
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
  tabelaPrazos.addEventListener('click', (evento) => {
    const linha = evento.target.closest('tr[data-href]');
    if (linha) {
      window.location.href = linha.dataset.href;
    }
  });

  carregarDashboard();

});
