/**
 * Autor: Guilherme Lange Dallora — comunicação e apresentação compartilhadas pelas telas de demandas.
 */
window.DemandasAPI = (() => {
  // Aberta pelo Express (http://localhost:PORTA/frontend/...): usa o mesmo servidor, em qualquer porta.
  // Com Live Server/arquivo local, usa a porta padrão da API.
  const base = window.DEMANDTRACK_API_URL ??
    (location.pathname.startsWith('/frontend/')
      ? location.origin : 'http://localhost:3000');

  async function requisitar(caminho, opcoes = {}) {
    // Envia o id do usuário logado (js/sessao.js) para a API saber quem está fazendo a ação.
    const usuario = window.Sessao ? window.Sessao.usuario() : null;
    const cabecalhos = { ...(opcoes.headers || {}) };
    if (usuario) cabecalhos['X-Usuario-Id'] = usuario.id;

    let resposta;
    try {
      resposta = await fetch(base + caminho, { ...opcoes, headers: cabecalhos });
    } catch {
      throw new Error('Não foi possível conectar à API. Verifique se o servidor está em execução.');
    }
    // 401 com alguém logado: a sessão não vale mais, então volta para o login.
    if (resposta.status === 401 && usuario) window.Sessao.sair();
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
