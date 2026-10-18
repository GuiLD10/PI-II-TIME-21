/**
 * esqueceu-senha.js — Validação da tela de recuperação de senha.
 * Autor: Bruno Arias Alves Cruz
 * Por enquanto, apenas valida o e-mail; ainda não envia instruções.
 */

// Espera o HTML estar disponível para acessar os elementos da página.
document.addEventListener('DOMContentLoaded', () => {
  const formRecuperarSenha = document.getElementById('form-recuperar-senha');
  if (!formRecuperarSenha) return;

  const email = document.getElementById('email');
  const erroEmail = document.getElementById('erro-email');
  const mensagemSucesso = document.getElementById('mensagem-sucesso');

  // Remove a mensagem e a borda vermelha do campo.
  function limparErro() {
    erroEmail.textContent = '';
    email.classList.remove('campo-erro');
    email.removeAttribute('aria-invalid');
  }

  // Mostra o problema e leva o cursor ao campo que precisa de correção.
  function mostrarErro(mensagem) {
    erroEmail.textContent = mensagem;
    email.classList.add('campo-erro');
    email.setAttribute('aria-invalid', 'true');
    email.focus();
  }

  // Ao editar o e-mail, limpa os avisos da tentativa anterior.
  email.addEventListener('input', () => {
    limparErro();
    mensagemSucesso.textContent = '';
  });

  formRecuperarSenha.addEventListener('submit', (evento) => {
    // Evita recarregar a página ao clicar em Enviar instruções.
    evento.preventDefault();
    limparErro();
    mensagemSucesso.textContent = '';
    email.value = email.value.trim();

    // Usa a mesma regra do login: texto antes do @ e domínio com ponto.
    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.value === '') {
      mostrarErro('Digite seu e-mail.');
      return;
    }
    if (email.validity.typeMismatch || !formatoEmail.test(email.value)) {
      mostrarErro('Digite um e-mail válido. Exemplo: nome@dominio.com.');
      return;
    }

    // Quando houver integração com o servidor, a solicitação será feita aqui.
    mensagemSucesso.textContent = 'E-mail validado. O envio de instruções ainda não está disponível.';
  });
});
