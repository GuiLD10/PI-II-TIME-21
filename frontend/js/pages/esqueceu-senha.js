/**
 * esqueceu-senha.js — Validações da tela de Recuperar Senha
 *
 * Validações implementadas:
 * - E-mail obrigatório
 * - Formato básico de e-mail
 *
 * Autor: Bruno Arias Alves Cruz
 */

document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // Referências dos elementos
  // ============================================================
  const formRecuperarSenha = document.getElementById('form-recuperar-senha');
  const email = document.getElementById('email');
  const erroEmail = document.getElementById('erro-email');
  const mensagemSucesso = document.getElementById('mensagem-sucesso');

  if (!formRecuperarSenha) return;

  // ============================================================
  // Validação do formulário de recuperação de senha
  // ============================================================
  formRecuperarSenha.addEventListener('submit', (evento) => {
    evento.preventDefault();

    erroEmail.textContent = '';
    mensagemSucesso.textContent = '';

    if (email.value.trim() === '') {
      erroEmail.textContent = 'Digite seu e-mail.';
    } else if (!email.value.includes('@') || !email.value.includes('.')) {
      erroEmail.textContent = 'Digite um e-mail valido.';
    } else {
      mensagemSucesso.textContent = 'Se o e-mail estiver cadastrado, as instrucoes serao enviadas.';
    }
  });

});
