/**
 * demandas.js — Validações da tela de Listagem de Demandas
 * 
 * Validações implementadas:
 * - Busca textual: comprimento mínimo para filtrar
 * - Filtros: feedback visual ao aplicar filtros ativos
 * - Botão "Nova demanda": redirecionamento para tela de cadastro
 * 
 * Autor: Guilherme Lange Dallora
 */

document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // Referências dos elementos
  // ============================================================
  const inputBusca = document.getElementById('filter-busca');
  const btnNovaDemanda = document.getElementById('btn-nova-demanda');

  const filtros = [
    document.getElementById('filter-status'),
    document.getElementById('filter-prioridade'),
    document.getElementById('filter-tipo'),
    document.getElementById('filter-projeto'),
    document.getElementById('filter-responsavel'),
  ];

  // ============================================================
  // Utilitários
  // ============================================================

  /**
   * Exibe uma mensagem de erro abaixo de um elemento.
   */
  function mostrarErro(elemento, mensagem) {
    limparErro(elemento);
    const span = document.createElement('span');
    span.className = 'error-msg';
    span.textContent = mensagem;
    span.style.marginTop = '4px';
    span.style.display = 'block';
    elemento.parentNode.style.position = 'relative';
    elemento.insertAdjacentElement('afterend', span);
    elemento.classList.add('campo-erro');
  }

  /**
   * Remove a mensagem de erro de um elemento.
   */
  function limparErro(elemento) {
    elemento.classList.remove('campo-erro');
    const erroExistente = elemento.parentNode.querySelector('.error-msg');
    if (erroExistente) {
      erroExistente.remove();
    }
  }

  // ============================================================
  // Validação da busca textual
  // ============================================================

  if (inputBusca) {
    inputBusca.addEventListener('input', () => {
      const texto = inputBusca.value.trim();

      // Se o campo não está vazio mas tem menos de 2 caracteres, avisa
      if (texto.length > 0 && texto.length < 2) {
        mostrarErro(inputBusca, 'Digite pelo menos 2 caracteres para buscar.');
      } else {
        limparErro(inputBusca);
      }
    });
  }

  // ============================================================
  // Feedback visual nos filtros ativos
  // ============================================================

  filtros.forEach((filtro) => {
    if (!filtro) return;

    filtro.addEventListener('change', () => {
      // Adiciona classe visual quando o filtro está ativo (valor selecionado)
      if (filtro.value !== '') {
        filtro.classList.add('filtro-ativo');
      } else {
        filtro.classList.remove('filtro-ativo');
      }
    });
  });

  // ============================================================
  // Botão "Nova demanda" — redireciona para o cadastro
  // ============================================================

  if (btnNovaDemanda) {
    btnNovaDemanda.addEventListener('click', () => {
      window.location.href = 'demanda-cadastro.html';
    });
  }

});
