/**
 * demanda-detalhes.js — Validações da tela de Detalhes da Demanda
 * 
 * Validações implementadas:
 * - Comentário: campo obrigatório, comprimento mínimo
 * - Cancelar demanda: confirmação antes da ação
 * 
 * Autor: Guilherme Lange Dallora
 */

document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // Referências dos elementos
  // ============================================================
  const txtComentario = document.getElementById('novo-comentario');
  const btnComentar = document.getElementById('btn-comentar');
  const btnCancelar = document.getElementById('btn-cancelar');

  // ============================================================
  // Utilitários de feedback visual
  // ============================================================

  /**
   * Exibe uma mensagem de erro abaixo de um elemento.
   * Remove mensagens anteriores antes de criar uma nova.
   */
  function mostrarErro(elemento, mensagem) {
    limparErro(elemento);
    const span = document.createElement('span');
    span.className = 'error-msg';
    span.textContent = mensagem;
    elemento.classList.add('campo-erro');
    elemento.parentNode.appendChild(span);
  }

  /**
   * Remove a mensagem de erro e o destaque visual de um elemento.
   */
  function limparErro(elemento) {
    elemento.classList.remove('campo-erro');
    const erroExistente = elemento.parentNode.querySelector('.error-msg');
    if (erroExistente) {
      erroExistente.remove();
    }
  }

  // ============================================================
  // Validação do formulário de comentário
  // ============================================================

  if (btnComentar && txtComentario) {
    btnComentar.addEventListener('click', (e) => {
      e.preventDefault();
      const texto = txtComentario.value.trim();

      // Campo obrigatório
      if (!texto) {
        mostrarErro(txtComentario, 'O comentário não pode estar vazio.');
        txtComentario.focus();
        return;
      }

      // Comprimento mínimo
      if (texto.length < 5) {
        mostrarErro(txtComentario, 'O comentário deve ter pelo menos 5 caracteres.');
        txtComentario.focus();
        return;
      }

      // Validação passou — limpa erros e simula envio
      limparErro(txtComentario);
      alert('Comentário enviado com sucesso!');
      txtComentario.value = '';
    });

    // Limpa o erro ao digitar
    txtComentario.addEventListener('input', () => {
      if (txtComentario.value.trim().length > 0) {
        limparErro(txtComentario);
      }
    });
  }

  // ============================================================
  // Confirmação ao cancelar demanda
  // ============================================================

  if (btnCancelar) {
    btnCancelar.addEventListener('click', (e) => {
      e.preventDefault();
      const confirma = confirm(
        'Tem certeza que deseja cancelar esta demanda?\nEssa ação não poderá ser desfeita.'
      );
      if (confirma) {
        alert('Demanda cancelada com sucesso.');
        // Futuramente: chamada ao backend para atualizar o status
      }
    });
  }

});
