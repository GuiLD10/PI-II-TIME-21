/**
 * sessao.js — Mantém o usuário logado enquanto ele navega pelas telas.
 * Autor: Bruno Arias Alves Cruz
 *
 * - Depois do login, os dados do usuário (id, nome, perfil e projetos) ficam guardados no navegador:
 *   sessionStorage (some ao fechar o navegador) ou localStorage (quando marca "Lembrar de mim").
 * - Em toda tela interna: se ninguém estiver logado, volta para o login.
 * - Mostra o nome e o perfil no topo da tela e o botão "Sair".
 * - O api.js lê o usuário daqui para enviar o id dele em cada requisição.
 */
window.Sessao = (() => {
  const CHAVE = 'demandtrack-usuario';

  // Devolve o usuário logado, ou null se ninguém entrou.
  function usuario() {
    const texto = sessionStorage.getItem(CHAVE) || localStorage.getItem(CHAVE);
    return texto ? JSON.parse(texto) : null;
  }

  // Guarda o usuário depois do login.
  function entrar(dados, lembrar) {
    const armazenamento = lembrar ? localStorage : sessionStorage;
    armazenamento.setItem(CHAVE, JSON.stringify(dados));
  }

  // Apaga o usuário e volta para o login.
  function sair() {
    sessionStorage.removeItem(CHAVE);
    localStorage.removeItem(CHAVE);
    location.href = 'login.html';
  }

  return { usuario, entrar, sair };
})();

// As telas de acesso (login e recuperação de senha) não exigem login.
const telaDeAcesso = /(login|esqueceu-senha)\.html$/.test(location.pathname);

// Roda já ao carregar o arquivo, antes das telas pedirem dados à API.
if (!telaDeAcesso && !window.Sessao.usuario()) {
  location.replace('login.html');
}

document.addEventListener('DOMContentLoaded', () => {
  const usuario = window.Sessao.usuario();
  if (telaDeAcesso || !usuario) return;

  // Topo da tela: iniciais, nome, perfil e botão Sair.
  const areaUsuario = document.querySelector('.app-topbar .user');
  if (areaUsuario) {
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = usuario.nome.slice(0, 2).toUpperCase();

    const botaoSair = document.createElement('button');
    botaoSair.type = 'button';
    botaoSair.className = 'btn btn-secondary btn-sm';
    botaoSair.textContent = 'Sair';
    botaoSair.addEventListener('click', window.Sessao.sair);

    areaUsuario.replaceChildren(avatar, usuario.nome + ' · ' + usuario.perfil + ' ', botaoSair);
  }

  // O Membro da Equipe não cria demandas (item 2.1.3), então o botão some para ele.
  const botaoNovaDemanda = document.getElementById('btn-nova-demanda');
  if (botaoNovaDemanda && usuario.perfil === 'Membro da Equipe') {
    botaoNovaDemanda.hidden = true;
  }

  // Links do menu marcados com data-somente-admin (ex.: Usuários) somem para quem não é Administrador.
  if (usuario.perfil !== 'Administrador') {
    document.querySelectorAll('[data-somente-admin]').forEach((link) => { link.hidden = true; });
  }
});
