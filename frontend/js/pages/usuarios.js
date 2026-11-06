/**
 * usuarios.js — Tela de Usuários (só Administrador)
 * Autor: Bruno Arias Alves Cruz
 *
 * - GET /usuarios preenche a tabela.
 * - POST /usuarios cadastra um usuário novo.
 * - PATCH /usuarios/:id/perfil troca o perfil quando o Administrador muda o select da linha.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const { requisitar, elemento } = window.DemandasAPI;

  const mensagem = document.getElementById('mensagem');
  const tabela = document.getElementById('tabela-usuarios');
  const form = document.getElementById('form-usuario');
  const erroForm = document.getElementById('erro-form');
  const eu = window.Sessao.usuario();
  const PERFIS = ['Administrador', 'Líder de Projeto', 'Membro da Equipe'];

  function avisar(texto, tipo) {
    mensagem.textContent = texto;
    mensagem.className = 'mensagem ' + tipo;
  }

  // Só o Administrador usa esta tela (o servidor também bloqueia com 403).
  if (eu.perfil !== 'Administrador') {
    avisar('Só o Administrador pode acessar esta tela.', 'erro');
    return;
  }
  document.getElementById('conteudo').hidden = false;

  // Desenha uma linha da tabela para cada usuário.
  async function carregar() {
    try {
      const { dados } = await requisitar('/usuarios');
      tabela.replaceChildren(...dados.map(linhaDoUsuario));
    } catch (erro) {
      avisar(erro.message, 'erro');
    }
  }

  function linhaDoUsuario(usuario) {
    const linha = document.createElement('tr');

    // Select com os três perfis; ao mudar, já salva no servidor.
    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Perfil de ' + usuario.nome);
    PERFIS.forEach((perfil) => select.append(new Option(perfil, perfil)));
    select.value = usuario.perfil;
    select.disabled = usuario.id === eu.id; // ninguém muda o próprio perfil
    select.addEventListener('change', async () => {
      try {
        await requisitar('/usuarios/' + encodeURIComponent(usuario.id) + '/perfil', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ perfil: select.value }),
        });
        avisar('Perfil de ' + usuario.nome + ' alterado para ' + select.value + '.', 'sucesso');
        await carregar();
      } catch (erro) {
        avisar(erro.message, 'erro');
        select.value = usuario.perfil; // volta para o perfil que estava
      }
    });

    const celulaPerfil = elemento('td');
    celulaPerfil.append(select);

    // Projetos do usuário; os que ele lidera aparecem com "(líder)".
    const projetos = usuario.projetoIds.map((id) => (usuario.liderDe.includes(id) ? id + ' (líder)' : id));

    linha.append(
      elemento('td', 'id-cell', usuario.id),
      elemento('td', '', usuario.nome),
      elemento('td', '', usuario.email),
      celulaPerfil,
      elemento('td', '', projetos.join(', ') || '—'),
    );
    return linha;
  }

  // Cadastro de usuário.
  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    erroForm.textContent = '';
    const corpo = {
      nome: document.getElementById('nome').value.trim(),
      email: document.getElementById('email').value.trim(),
      senha: document.getElementById('senha').value,
      perfil: document.getElementById('perfil').value,
    };
    // Validação na tela (o servidor valida de novo).
    if (corpo.nome.length < 2) { erroForm.textContent = 'Informe o nome.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(corpo.email)) { erroForm.textContent = 'Informe um e-mail válido.'; return; }
    if (corpo.senha.length < 6) { erroForm.textContent = 'A senha precisa ter pelo menos 6 caracteres.'; return; }

    try {
      const { dados } = await requisitar('/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(corpo),
      });
      form.reset();
      avisar(dados.nome + ' cadastrado como ' + dados.perfil + '. Vincule-o a um projeto na tela Projetos.', 'sucesso');
      await carregar();
    } catch (erro) {
      erroForm.textContent = erro.message;
    }
  });

  carregar();
});
