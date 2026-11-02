/**
 * Autor: Guilherme Lange Dallora — detalhes, comentários, histórico e ações da demanda.
 *
 * Rotas usadas:
 * - GET   /demandas/:id               dados da demanda + o que o usuário logado pode fazer (permissoes)
 * - GET   /demandas/:id/comentarios   e POST para registrar um comentário
 * - GET   /demandas/:id/historico     alterações de status, responsável, prioridade e prazo
 * - PATCH /demandas/:id/status        mudar o status ou cancelar
 */
document.addEventListener('DOMContentLoaded', () => {
  const { requisitar, elemento, badge, data, rotulos } = window.DemandasAPI;
  const id = new URLSearchParams(location.search).get('id');
  const caminho = '/demandas/' + encodeURIComponent(id || '');
  const conteudo = document.getElementById('demanda-conteudo');
  const mensagem = document.getElementById('detalhes-mensagem');
  const lista = document.getElementById('comentarios-lista');
  const contador = document.getElementById('comentarios-count');
  const formulario = document.getElementById('form-comentario');
  const texto = document.getElementById('novo-comentario');
  const botao = document.getElementById('btn-comentar');
  const feedback = document.getElementById('comentario-mensagem');
  const tentarComentarios = document.getElementById('btn-recarregar-comentarios');
  const tentar = document.getElementById('btn-recarregar');
  const listaHistorico = document.getElementById('historico-lista');
  const contadorHistorico = document.getElementById('historico-count');
  const botaoEditar = document.getElementById('btn-editar');
  const botaoCancelar = document.getElementById('btn-cancelar');
  const seletorStatus = document.getElementById('novo-status');
  const botaoStatus = document.getElementById('btn-alterar-status');
  const mensagemAcoes = document.getElementById('acoes-mensagem');
  let comentarios = [];
  let demandaAtual = null;

  // Data e hora no formato brasileiro (ex.: 25/08/2026 14:30).
  function dataHora(valor) {
    return new Date(valor).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  }

  function renderizarDemanda(demanda) {
    document.title = demanda.id + ' — ' + demanda.titulo + ' — DemandTrack';
    document.getElementById('demanda-breadcrumb').textContent = demanda.id;
    document.getElementById('demanda-id').textContent = demanda.id;
    document.getElementById('demanda-titulo').textContent = demanda.titulo;
    document.getElementById('demanda-descricao').textContent = demanda.descricao;
    document.getElementById('demanda-badges').replaceChildren(
      badge('badge-' + demanda.status, rotulos.status[demanda.status]),
      badge('badge-p-' + demanda.prioridade, rotulos.prioridade[demanda.prioridade]),
      badge('badge-tipo', rotulos.tipo[demanda.tipo])
    );
    ['status', 'prioridade', 'tipo'].forEach((campo) => {
      document.getElementById('meta-' + campo).textContent = rotulos[campo][demanda[campo]];
    });
    document.getElementById('meta-projeto').textContent = demanda.projeto;
    document.getElementById('meta-responsavel').textContent = demanda.responsavel || 'Não atribuído';
    ['criacao', 'atualizacao', 'prazo'].forEach((campo) => {
      document.getElementById('meta-' + campo).textContent = data(demanda[campo]);
    });

    const ciclo = demanda.status === 'cancelada' ? ['cancelada'] : ['aberta', 'andamento', 'revisao', 'concluida'];
    const indice = ciclo.indexOf(demanda.status);
    document.getElementById('demanda-ciclo').replaceChildren(...ciclo.map((status, posicao) =>
      elemento('div', 'lifecycle-step' + (posicao === indice ? ' active' : posicao < indice ? ' completed' : ''), rotulos.status[status])
    ));
  }

  // Mostra só as ações que a API diz que o usuário logado pode fazer.
  function renderizarAcoes(permissoes) {
    botaoEditar.hidden = !permissoes.editar;
    botaoCancelar.hidden = !permissoes.cancelar;
    seletorStatus.replaceChildren(...permissoes.proximosStatus.map((status) => new Option(rotulos.status[status], status)));
    const podeMudar = permissoes.proximosStatus.length > 0;
    seletorStatus.disabled = botaoStatus.disabled = !podeMudar;
    if (!podeMudar) seletorStatus.append(new Option('Nenhuma mudança permitida', ''));
  }

  function renderizarComentarios() {
    contador.textContent = comentarios.length;
    lista.replaceChildren();
    if (!comentarios.length) {
      lista.append(elemento('p', 'detail-section-body', 'Nenhum comentário registrado.'));
      return;
    }
    comentarios.forEach((comentario) => {
      const item = elemento('article', 'comment');
      const nome = comentario.usuario.nome;
      const avatar = elemento('div', 'avatar', nome.slice(0, 2).toUpperCase());
      const corpo = elemento('div', 'comment-content');
      const cabecalho = elemento('div', 'comment-header');
      cabecalho.append(elemento('span', 'author', nome), elemento('time', 'date', dataHora(comentario.criadoEm)));
      cabecalho.querySelector('time').dateTime = comentario.criadoEm;
      // Dados da API são inseridos como texto para preservar segurança e quebras de linha.
      corpo.append(cabecalho, elemento('div', 'comment-body', comentario.texto));
      item.append(avatar, corpo);
      lista.append(item);
    });
  }

  // Transforma uma linha do histórico numa frase. Ex.: "Mateus alterou o status de Aberta para Em andamento."
  function fraseDoHistorico(item) {
    const rotulo = (campo, valor) => {
      if (campo === 'status' || campo === 'prioridade') return rotulos[campo][valor] || valor;
      if (campo === 'prazo') return valor ? data(valor) : 'sem prazo';
      return valor || 'Não atribuído'; // responsável
    };
    if (item.campo === 'status' && item.valorNovo === 'cancelada') {
      return item.usuario + ' cancelou a demanda.';
    }
    const nomesCampos = { status: 'o status', prioridade: 'a prioridade', responsavel: 'o responsável', prazo: 'o prazo' };
    return item.usuario + ' alterou ' + (nomesCampos[item.campo] || item.campo) + ' de ' +
      rotulo(item.campo, item.valorAnterior) + ' para ' + rotulo(item.campo, item.valorNovo) + '.';
  }

  function itemHistorico(textoItem, quando) {
    const item = elemento('div', 'history-item');
    const conteudoItem = elemento('div', 'history-content');
    conteudoItem.append(elemento('div', 'history-text', textoItem), elemento('div', 'history-date', quando));
    item.append(elemento('div', 'history-icon', '✦'), conteudoItem);
    return item;
  }

  async function carregarHistorico(criador) {
    try {
      const resposta = await requisitar(caminho + '/historico');
      // Primeiro item: a criação da demanda. Depois, cada alteração registrada no banco.
      listaHistorico.replaceChildren(
        itemHistorico('Demanda criada por ' + criador + '.', data(demandaAtual.criacao)),
        ...resposta.dados.map((item) => itemHistorico(fraseDoHistorico(item), dataHora(item.alteradoEm)))
      );
      contadorHistorico.textContent = resposta.total + 1;
    } catch (erro) {
      listaHistorico.replaceChildren(elemento('p', 'detail-section-body', erro.message));
      contadorHistorico.textContent = '—';
    }
  }

  async function carregarComentarios() {
    tentarComentarios.hidden = true;
    lista.replaceChildren(elemento('p', 'detail-section-body', 'Carregando comentários…'));
    try {
      const resposta = await requisitar(caminho + '/comentarios');
      comentarios = resposta.dados;
      renderizarComentarios();
    } catch (erro) {
      lista.replaceChildren(elemento('p', 'detail-section-body', erro.message));
      contador.textContent = '—';
      tentarComentarios.hidden = false;
    }
  }

  async function carregar() {
    conteudo.hidden = true;
    tentar.hidden = true;
    mensagem.textContent = 'Carregando demanda…';
    [texto, botao].forEach((campo) => { campo.disabled = true; });
    try {
      const resposta = await requisitar(caminho);
      demandaAtual = resposta.dados;
      renderizarDemanda(resposta.dados);
      renderizarAcoes(resposta.permissoes);
      conteudo.hidden = false;
      mensagem.textContent = '';
      [texto, botao].forEach((campo) => { campo.disabled = false; });
      // Falhas nos comentários ou no histórico não escondem os detalhes já carregados.
      await carregarComentarios();
      const usuarios = await requisitar('/usuarios').catch(() => ({ dados: [] }));
      const criador = usuarios.dados.find((usuario) => usuario.id === resposta.dados.criadorId);
      await carregarHistorico(criador ? criador.nome : resposta.dados.criadorId);
    } catch (erro) {
      // Ex.: 404 (não existe) ou 403 (sem acesso ao projeto) aparecem na tela.
      mensagem.textContent = erro.message;
      tentar.hidden = false;
    }
  }

  // Envia o novo status para a API. Cancelar usa a mesma rota, com status "cancelada".
  async function mudarStatus(novoStatus) {
    mensagemAcoes.textContent = 'Salvando…';
    try {
      await requisitar(caminho + '/status', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: novoStatus }),
      });
      await carregar();
      mensagemAcoes.textContent = 'Status alterado para ' + rotulos.status[novoStatus] + '.';
    } catch (erro) {
      mensagemAcoes.textContent = erro.message; // ex.: 400 transição inválida, 403 sem permissão
    }
  }

  botaoStatus.addEventListener('click', () => {
    if (seletorStatus.value) mudarStatus(seletorStatus.value);
  });
  botaoCancelar.addEventListener('click', () => {
    // A demanda não é apagada: só muda para "Cancelada" e continua no histórico.
    if (confirm('Cancelar esta demanda? Ela continuará registrada como Cancelada.')) mudarStatus('cancelada');
  });
  botaoEditar.addEventListener('click', () => {
    location.href = 'demanda-cadastro.html?id=' + encodeURIComponent(id);
  });

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (!texto.value.trim()) {
      feedback.textContent = 'O comentário não pode estar vazio.';
      texto.focus();
      return;
    }
    [texto, botao].forEach((campo) => { campo.disabled = true; });
    feedback.textContent = 'Enviando comentário…';
    try {
      // O autor é o usuário logado: a API sabe quem é pelo cabeçalho enviado pelo api.js.
      await requisitar(caminho + '/comentarios', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto: texto.value.trim() }),
      });
      texto.value = '';
      feedback.textContent = 'Comentário registrado.';
      await carregarComentarios();
    } catch (erro) {
      feedback.textContent = erro.message;
    } finally {
      [texto, botao].forEach((campo) => { campo.disabled = false; });
    }
  });

  document.getElementById('global-search').addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') location.href = 'demandas.html?busca=' + encodeURIComponent(evento.target.value.trim());
  });
  tentar.addEventListener('click', carregar);
  tentarComentarios.addEventListener('click', carregarComentarios);
  if (!id) {
    mensagem.textContent = 'Informe o ID da demanda na URL, por exemplo: ?id=DEM-0231.';
    tentar.hidden = true;
    return;
  }
  carregar();
});
