/**
 * login.js — Validações da tela de Login
 *
 * Validações implementadas:
 * - E-mail obrigatório e formato básico
 * - Senha obrigatória e tamanho mínimo
 *
 * Autor: Bruno Arias Alves Cruz
 */

document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // Referências dos elementos
  // ============================================================
  const formLogin = document.getElementById('form-login');
  const email = document.getElementById('email');
  const senha = document.getElementById('senha');
  const erroEmail = document.getElementById('erro-email');
  const erroSenha = document.getElementById('erro-senha');

  if (!formLogin) return;

  // ============================================================
  // Validação do formulário de login
  // ============================================================
  formLogin.addEventListener('submit', (evento) => {
    let formularioValido = true;

    erroEmail.textContent = '';
    erroSenha.textContent = '';

    if (email.value.trim() === '') {
      erroEmail.textContent = 'Digite seu e-mail.';
      formularioValido = false;
    } else if (!email.value.includes('@') || !email.value.includes('.')) {
      erroEmail.textContent = 'Digite um e-mail valido.';
      formularioValido = false;
    }

    if (senha.value.trim() === '') {
      erroSenha.textContent = 'Digite sua senha.';
      formularioValido = false;
    } else if (senha.value.length < 6) {
      erroSenha.textContent = 'A senha deve ter pelo menos 6 caracteres.';
      formularioValido = false;
    }

    if (!formularioValido) {
      evento.preventDefault();
    }
  });

});
