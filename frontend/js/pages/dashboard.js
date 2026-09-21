/**
 * dashboard.js — Interações da tela de Dashboard
 *
 * Funcionalidades:
 * - Botão "Nova demanda": redirecionamento para tela de cadastro
 * - Linhas da tabela de demandas recentes: abrem os detalhes da demanda
 *
 * Autor: Marcelo França Michelino de Oliveira
 */

document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // Referências dos elementos
  // ============================================================
  const btnNovaDemanda = document.getElementById('btn-nova-demanda');
  const linhasClicaveis = document.querySelectorAll('tr[data-href]');

  // ============================================================
  // Botão "Nova demanda" — redireciona para o cadastro
  // ============================================================
  if (btnNovaDemanda) {
    btnNovaDemanda.addEventListener('click', () => {
      window.location.href = 'demanda-cadastro.html';
    });
  }

  // ============================================================
  // Linhas da tabela — clique abre os detalhes da demanda
  // ============================================================
  linhasClicaveis.forEach((linha) => {
    linha.addEventListener('click', () => {
      window.location.href = linha.dataset.href;
    });
  });

});
