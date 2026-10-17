/**
 * Autor: Guilherme Lange Dallora — comunicação e apresentação compartilhadas pelas telas de demandas.
 */
window.DemandasAPI = (() => {
  // No Express, usa a mesma origem. Com Live Server/arquivo local, usa a porta padrão da API.
  const base = window.DEMANDTRACK_API_URL ??
    (location.pathname.startsWith('/frontend/') && location.port === '3000'
      ? location.origin : 'http://localhost:3000');

  async function requisitar(caminho, opcoes = {}) {
    let resposta;
    try {
      resposta = await fetch(base + caminho, opcoes);
    } catch {
      throw new Error('Não foi possível conectar à API. Verifique se o servidor está em execução.');
    }
    const corpo = await resposta.json();
    if (!resposta.ok) throw new Error(corpo.erro || 'Não foi possível concluir a requisição.');
    return corpo;
  }

  function elemento(tag, classe = '', texto) {
    const el = document.createElement(tag);
    el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  function badge(classe, texto) {
    const el = elemento('span', 'badge ' + classe);
    el.append(elemento('span', 'dot'), document.createTextNode(texto));
    return el;
  }

  function data(valor) {
    return valor ? valor.slice(0, 10).split('-').reverse().join('/') : '—';
  }

  const rotulos = {
    status: { aberta: 'Aberta', andamento: 'Em andamento', revisao: 'Em revisão', concluida: 'Concluída', cancelada: 'Cancelada' },
    prioridade: { critica: 'Crítica', alta: 'Alta', media: 'Média', baixa: 'Baixa' },
    tipo: { tarefa: 'Tarefa', defeito: 'Defeito', melhoria: 'Melhoria', documentacao: 'Documentação' },
  };
  return { requisitar, elemento, badge, data, rotulos };
})();
