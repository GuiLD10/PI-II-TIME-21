/**
 * projetos.js — Tela de Projetos
 * Autor: Bruno Arias Alves Cruz
 *
 * - GET /projetos e GET /usuarios carregam os projetos visíveis e as pessoas.
 * - Administrador: "+ Novo projeto" e "Editar" (POST /projetos e PUT /projetos/:id).
 * - Administrador ou o líder do projeto: "Gerenciar equipe" (PUT /projetos/:id/equipe).
 * O servidor confere as mesmas permissões: esconder o botão aqui é só para a tela ficar limpa.
 */
document.addEventListener('DOMContentLoaded', () => {
  const { requisitar, elemento } = window.DemandasAPI;

  const lista = document.getElementById('lista-projetos');
  const mensagem = document.getElementById('mensagem');
  const painelForm = document.getElementById('painel-form');
  const form = document.getElementById('form-projeto');
  const campoNome = document.getElementById('nome');
  const campoDescricao = document.getElementById('descricao');
  const campoLider = document.getElementById('lider');
  const erroForm = document.getElementById('erro-form');
  const botaoNovo = document.getElementById('btn-novo-projeto');

  let projetos = [];
  let usuarios = [];
  let eu = window.Sessao.usuario();
  let idEmEdicao = null; // null = criando um projeto novo

  // Mostra uma mensagem de sucesso ou de erro no topo da tela.
  function avisar(texto, tipo) {
    mensagem.textContent = texto;
    mensagem.className = 'mensagem ' + tipo;
  }

  const nomeDe = (id) => (usuarios.find((u) => u.id === id) || { nome: id }).nome;
  const ehAdmin = () => eu.perfil === 'Administrador';
  // Mesma regra do servidor (permissoes.ts): Administrador ou o líder DESTE projeto.
  const podeMontarEquipe = (projeto) => ehAdmin() || projeto.liderId === eu.id;

  // ------------------------------------------------------------
  // Carrega os dados e desenha a tela
  // ------------------------------------------------------------
  async function carregar() {
    try {
      const [respProjetos, respUsuarios] = await Promise.all([requisitar('/projetos'), requisitar('/usuarios')]);
      projetos = respProjetos.dados;
      usuarios = respUsuarios.dados;
      // Usa o perfil que está no banco agora (o Administrador pode ter mudado depois do login).
      eu = usuarios.find((u) => u.id === eu.id) || eu;
      botaoNovo.hidden = !ehAdmin();
      document.getElementById('subtitulo').textContent = ehAdmin()
        ? 'Crie projetos, escolha o líder e monte a equipe de cada um.'
        : eu.perfil === 'Líder de Projeto'
          ? 'Monte a equipe dos projetos que você lidera.'
          : 'Projetos dos quais você participa.';
      desenhar();
    } catch (erro) {
      lista.replaceChildren(elemento('p', 'state-msg', erro.message));
    }
  }

  function desenhar() {
    if (projetos.length === 0) {
      lista.replaceChildren(elemento('p', 'state-msg', 'Nenhum projeto para mostrar.'));
      return;
    }
    lista.replaceChildren(...projetos.map(cartaoDoProjeto));
  }

  // Um cartão com nome, descrição, líder, equipe e os botões permitidos.
  function cartaoDoProjeto(projeto) {
    const cartao = elemento('section', 'panel');

    const cabecalho = elemento('div', 'panel-header');
    const titulo = elemento('h2', '', projeto.nome);
    titulo.append(elemento('span', 'id-cell', projeto.id));
    const acoes = elemento('div', 'panel-actions');
    cabecalho.append(titulo, acoes);

    const corpo = elemento('div', 'panel-body');
    corpo.append(elemento('p', 'projeto-descricao', projeto.descricao));

    const linhaLider = elemento('p', 'projeto-info');
    linhaLider.append(elemento('strong', '', 'Líder: '), nomeDe(projeto.liderId));
    corpo.append(linhaLider);

    const linhaEquipe = elemento('p', 'projeto-info');
    linhaEquipe.append(elemento('strong', '', 'Equipe (' + projeto.equipeIds.length + '):'));
    const chips = elemento('div', 'chips');
    projeto.equipeIds.forEach((id) => {
      chips.append(elemento('span', id === projeto.liderId ? 'chip lider' : 'chip', nomeDe(id)));
    });
    corpo.append(linhaEquipe, chips);

    if (ehAdmin()) {
      const botaoEditar = elemento('button', 'btn btn-secondary btn-sm', 'Editar');
      botaoEditar.type = 'button';
      botaoEditar.addEventListener('click', () => abrirForm(projeto));
      acoes.append(botaoEditar);
    }
    if (podeMontarEquipe(projeto)) {
      const botaoEquipe = elemento('button', 'btn btn-primary btn-sm', 'Gerenciar equipe');
      botaoEquipe.type = 'button';
      botaoEquipe.addEventListener('click', () => {
        const aberto = corpo.querySelector('.equipe-editor');
        if (aberto) aberto.remove();
        else corpo.append(editorDeEquipe(projeto));
      });
      acoes.append(botaoEquipe);
    }

    cartao.append(cabecalho, corpo);
    return cartao;
  }

  // Lista de caixas de seleção com todos os usuários; marcados = estão na equipe.
  function editorDeEquipe(projeto) {
    const editor = elemento('div', 'equipe-editor');
    const opcoes = elemento('div', 'equipe-opcoes');

    usuarios.forEach((usuario) => {
      const rotulo = elemento('label');
      const caixa = document.createElement('input');
      caixa.type = 'checkbox';
      caixa.value = usuario.id;
      caixa.checked = projeto.equipeIds.includes(usuario.id);
      // O líder não pode sair da equipe do próprio projeto.
      caixa.disabled = usuario.id === projeto.liderId;
      rotulo.append(caixa, usuario.nome + ' ', elemento('span', 'perfil', usuario.perfil));
      opcoes.append(rotulo);
    });

    const botaoSalvar = elemento('button', 'btn btn-primary btn-sm', 'Salvar equipe');
    botaoSalvar.type = 'button';
    botaoSalvar.addEventListener('click', async () => {
      const usuarioIds = [...opcoes.querySelectorAll('input:checked')].map((caixa) => caixa.value);
      botaoSalvar.disabled = true;
      try {
        await requisitar('/projetos/' + encodeURIComponent(projeto.id) + '/equipe', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ usuarioIds }),
        });
        avisar('Equipe de ' + projeto.nome + ' atualizada.', 'sucesso');
        await carregar();
      } catch (erro) {
        avisar(erro.message, 'erro');
        botaoSalvar.disabled = false;
      }
    });

    editor.append(elemento('p', 'projeto-info', 'Marque quem participa do projeto:'), opcoes, botaoSalvar);
    return editor;
  }

  // ------------------------------------------------------------
  // Formulário de criar/editar (só Administrador)
  // ------------------------------------------------------------
  function abrirForm(projeto) {
    idEmEdicao = projeto ? projeto.id : null;
    document.getElementById('titulo-form').textContent = projeto ? 'Editar ' + projeto.nome : 'Novo projeto';
    campoNome.value = projeto ? projeto.nome : '';
    campoDescricao.value = projeto ? projeto.descricao : '';
    // Só quem tem o perfil Líder de Projeto pode ser escolhido como líder.
    const lideres = usuarios.filter((u) => u.perfil === 'Líder de Projeto');
    campoLider.replaceChildren(new Option('Selecione o líder', ''),
      ...lideres.map((u) => new Option(u.nome + ' (' + u.email + ')', u.id)));
    campoLider.value = projeto ? projeto.liderId : '';
    erroForm.textContent = '';
    painelForm.hidden = false;
    campoNome.focus();
  }

  botaoNovo.addEventListener('click', () => abrirForm(null));
  document.getElementById('btn-cancelar').addEventListener('click', () => { painelForm.hidden = true; });

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    erroForm.textContent = '';

    // Validação na tela (o servidor valida de novo).
    if (campoNome.value.trim().length < 3) { erroForm.textContent = 'Informe o nome (mínimo de 3 caracteres).'; return; }
    if (campoDescricao.value.trim() === '') { erroForm.textContent = 'Informe a descrição.'; return; }
    if (campoLider.value === '') { erroForm.textContent = 'Escolha o líder do projeto.'; return; }

    const corpo = { nome: campoNome.value.trim(), descricao: campoDescricao.value.trim(), liderId: campoLider.value };
    try {
      await requisitar(idEmEdicao ? '/projetos/' + encodeURIComponent(idEmEdicao) : '/projetos', {
        method: idEmEdicao ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(corpo),
      });
      painelForm.hidden = true;
      avisar(idEmEdicao ? 'Projeto atualizado.' : 'Projeto criado. O líder já entrou na equipe.', 'sucesso');
      await carregar();
    } catch (erro) {
      erroForm.textContent = erro.message;
    }
  });

  carregar();
});
