/**
 * Autor: Guilherme Lange Dallora — GET de detalhes/comentários e POST de comentários.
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
  const autor = document.getElementById('comentario-usuario');
  const texto = document.getElementById('novo-comentario');
  const botao = document.getElementById('btn-comentar');
  const feedback = document.getElementById('comentario-mensagem');
  const tentarComentarios = document.getElementById('btn-recarregar-comentarios');
  const tentar = document.getElementById('btn-recarregar');
  let comentarios = [];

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
    document.getElementById('historico-criacao').textContent = data(demanda.criacao);
    document.getElementById('demanda-criador').textContent = 'Demanda criada por ' + demanda.criadorId + '.';

    const ciclo = demanda.status === 'cancelada' ? ['cancelada'] : ['aberta', 'andamento', 'revisao', 'concluida'];
    const indice = ciclo.indexOf(demanda.status);
    document.getElementById('demanda-ciclo').replaceChildren(...ciclo.map((status, posicao) =>
      elemento('div', 'lifecycle-step' + (posicao === indice ? ' active' : posicao < indice ? ' completed' : ''), rotulos.status[status])
    ));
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
      const horario = new Date(comentario.criadoEm).toLocaleString('pt-BR', {
        timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short',
      });
      cabecalho.append(elemento('span', 'author', nome), elemento('time', 'date', horario));
      cabecalho.querySelector('time').dateTime = comentario.criadoEm;
      // Dados da API são inseridos como texto para preservar segurança e quebras de linha.
      corpo.append(cabecalho, elemento('div', 'comment-body', comentario.texto));
      item.append(avatar, corpo);
      lista.append(item);
    });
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
    [autor, texto, botao].forEach((campo) => { campo.disabled = true; });
    try {
      const resposta = await requisitar(caminho);
      renderizarDemanda(resposta.dados);
      conteudo.hidden = false;
      mensagem.textContent = '';
      // Falhas nos usuários ou comentários não escondem os detalhes já carregados.
      await carregarComentarios();
      try {
        const usuarios = await requisitar('/usuarios');
        const anterior = autor.value;
        autor.replaceChildren(new Option('Selecione um usuário', ''),
          ...usuarios.dados.map((usuario) => new Option(usuario.nome + ' — ' + usuario.perfil, usuario.id)));
        autor.value = anterior;
        const criador = usuarios.dados.find((usuario) => usuario.id === resposta.dados.criadorId);
        document.getElementById('demanda-criador').textContent = 'Demanda criada por ' + (criador?.nome || resposta.dados.criadorId) + '.';
        [autor, texto, botao].forEach((campo) => { campo.disabled = false; });
        feedback.textContent = '';
      } catch (erro) {
        feedback.textContent = erro.message;
        tentar.hidden = false;
      }
    } catch (erro) {
      mensagem.textContent = erro.message;
      tentar.hidden = false;
    }
  }

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (!texto.value.trim()) {
      feedback.textContent = 'O comentário não pode estar vazio.';
      texto.focus();
      return;
    }
    if (!autor.value) {
      feedback.textContent = 'Selecione o autor do comentário.';
      autor.focus();
      return;
    }
    [autor, texto, botao].forEach((campo) => { campo.disabled = true; });
    feedback.textContent = 'Enviando comentário…';
    try {
      await requisitar(caminho + '/comentarios', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto: texto.value.trim(), usuarioId: autor.value }),
      });
      texto.value = '';
      feedback.textContent = 'Comentário registrado.';
      await carregarComentarios();
    } catch (erro) {
      feedback.textContent = erro.message;
    } finally {
      [autor, texto, botao].forEach((campo) => { campo.disabled = false; });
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
