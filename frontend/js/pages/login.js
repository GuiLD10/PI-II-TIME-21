/**
 * login.js — Validação e interações da tela de login.
 * Autor: Bruno Arias Alves Cruz
 * Esta etapa valida os campos; a autenticação no servidor será feita depois.
 */

// Espera o HTML carregar antes de procurar os campos e botões.
document.addEventListener('DOMContentLoaded', () => {
  const formLogin = document.getElementById('form-login');
  if (!formLogin) return;

  // Cada variável guarda um elemento do HTML pelo seu id.
  const email = document.getElementById('email');
  const senha = document.getElementById('senha');
  const erroEmail = document.getElementById('erro-email');
  const erroSenha = document.getElementById('erro-senha');
  const botaoMostrarSenha = document.getElementById('mostrar-senha');

  // Essas duas funções evitam repetir o código que mostra e limpa os erros.
  function mostrarErro(campo, aviso, mensagem) {
    aviso.textContent = mensagem;
    campo.classList.add('campo-erro');
    campo.setAttribute('aria-invalid', 'true');
  }

  function limparErro(campo, aviso) {
    aviso.textContent = '';
    campo.classList.remove('campo-erro');
    campo.removeAttribute('aria-invalid');
  }

  // O evento input acontece sempre que a pessoa altera o conteúdo do campo.
  email.addEventListener('input', () => {
    limparErro(email, erroEmail);
  });

  senha.addEventListener('input', () => {
    limparErro(senha, erroSenha);
  });

  // password esconde os caracteres; text permite ler a senha digitada.
  botaoMostrarSenha.addEventListener('click', () => {
    const senhaEstaOculta = senha.type === 'password';
    senha.type = senhaEstaOculta ? 'text' : 'password';
    botaoMostrarSenha.textContent = senhaEstaOculta ? 'Ocultar' : 'Mostrar';
    botaoMostrarSenha.setAttribute('aria-pressed', String(senhaEstaOculta));
  });

  formLogin.addEventListener('submit', (evento) => {
    // Impede o envio padrão, para validar antes de mudar de página.
    evento.preventDefault();
    limparErro(email, erroEmail);
    limparErro(senha, erroSenha);

    // trim remove espaços das pontas do e-mail, sem alterar a senha.
    email.value = email.value.trim();

    // Exige texto antes do @, um domínio com ponto e nenhum espaço.
    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.value === '') {
      mostrarErro(email, erroEmail, 'Digite seu e-mail.');
    } else if (email.validity.typeMismatch || !formatoEmail.test(email.value)) {
      mostrarErro(email, erroEmail, 'Digite um e-mail válido. Exemplo: nome@dominio.com.');
    }

    // Mantém a regra atual do protótipo: senha com pelo menos 6 caracteres.
    if (senha.value.trim() === '') {
      mostrarErro(senha, erroSenha, 'Digite sua senha.');
    } else if (senha.value.length < 6) {
      mostrarErro(senha, erroSenha, 'A senha deve ter pelo menos 6 caracteres.');
    }

    // Leva o cursor ao primeiro campo com erro e interrompe o envio com return.
    if (erroEmail.textContent !== '') {
      email.focus();
      return;
    }
    if (erroSenha.textContent !== '') {
      senha.focus();
      return;
    }

    // Por enquanto, apenas abre a listagem. Isso ainda não autentica o usuário.
    // Usar o endereço do action evita colocar o e-mail e a senha na URL.
    window.location.href = formLogin.action;
  });
});
