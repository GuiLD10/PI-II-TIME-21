/**
 * Autor: Guilherme Lange Dallora — listagem, filtros, busca e ordenação via GET /demandas.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const { requisitar, elemento, badge, data, rotulos } = window.DemandasAPI;
  const tabela = document.querySelector('#demandas-table tbody');
  const contador = document.querySelector('.results-count');
  const aviso = document.getElementById('demandas-mensagem');
  const ordenar = document.getElementById('sort-by');
  const busca = document.getElementById('filter-busca');
  const buscaGlobal = document.getElementById('global-search');
  const nomes = ['status', 'prioridade', 'tipo', 'projeto', 'responsavel'];
  const filtros = Object.fromEntries(nomes.map((nome) => [nome, document.getElementById('filter-' + nome)]));
  let numeroRequisicao = 0;
  let atraso;

  function parametros() {
    const params = new URLSearchParams();
    nomes.forEach((nome) => {
      const filtro = filtros[nome];
      filtro.classList.toggle('filtro-ativo', !!filtro.value);
      if (filtro.value) params.set(nome, filtro.value);
    });
    if (busca.value.trim()) params.set('busca', busca.value.trim());
    const [campo, ordem = 'asc'] = ordenar.value.split('-');
    params.set('ordenarPor', campo);
    params.set('ordem', ordem);
    return params;
  }

  function estado(texto) {
    const linha = elemento('tr');
    const celula = elemento('td', 'state-msg', texto);
    celula.colSpan = 9;
    linha.append(celula);
    tabela.replaceChildren(linha);
  }

  function renderizar(demandas) {
    tabela.replaceChildren();
    if (!demandas.length) return estado('Nenhuma demanda encontrada para os critérios informados.');
    demandas.forEach((demanda) => {
      const destino = 'demanda-detalhes.html?id=' + encodeURIComponent(demanda.id);
      const linha = elemento('tr');
      const titulo = elemento('td', 'title-cell');
      const link = elemento('a', '', demanda.titulo);
      link.href = destino;
      titulo.append(link);
      const tipo = elemento('td');
      tipo.append(badge('badge-tipo', rotulos.tipo[demanda.tipo]));
      const prioridade = elemento('td');
      prioridade.append(badge('badge-p-' + demanda.prioridade, rotulos.prioridade[demanda.prioridade]));
      const status = elemento('td');
      status.append(badge('badge-' + demanda.status, rotulos.status[demanda.status]));
      linha.append(
        elemento('td', 'id-cell', demanda.id), titulo, tipo, prioridade, status,
        elemento('td', 'col-projeto', demanda.projeto),
        elemento('td', '', demanda.responsavel || 'Não atribuído'),
        elemento('td', 'mono col-criacao', data(demanda.criacao)),
        elemento('td', 'mono', data(demanda.prazo))
      );
      linha.addEventListener('click', (evento) => {
        if (!evento.target.closest('a')) window.location.href = destino;
      });
      tabela.append(linha);
    });
  }

  async function carregar() {
    clearTimeout(atraso);
    const numero = ++numeroRequisicao;
    const params = parametros();
    history.replaceState(null, '', location.pathname + '?' + params.toString());
    aviso.textContent = '';
    contador.textContent = 'Carregando…';
    estado('Carregando demandas…');
    try {
      const resposta = await requisitar('/demandas?' + params.toString());
      // Uma resposta antiga não deve substituir resultados dos filtros mais recentes.
      if (numero !== numeroRequisicao) return;
      renderizar(resposta.dados);
      contador.textContent = resposta.total + (resposta.total === 1 ? ' demanda encontrada' : ' demandas encontradas');
    } catch (erro) {
      if (numero !== numeroRequisicao) return;
      estado('Dados indisponíveis.');
      contador.textContent = 'Listagem indisponível';
      aviso.textContent = erro.message;
    }
  }

  try {
    const [projetos, usuarios] = await Promise.all([requisitar('/projetos'), requisitar('/usuarios')]);
    filtros.projeto.replaceChildren(new Option('Todos os projetos', ''),
      ...projetos.dados.map((projeto) => new Option(projeto.nome, projeto.id)));
    filtros.responsavel.replaceChildren(new Option('Todos os responsáveis', ''),
      ...usuarios.dados.map((usuario) => new Option(usuario.nome, usuario.id)),
      new Option('Não atribuído', 'nao-atribuido'));
  } catch (erro) {
    aviso.textContent = erro.message;
    estado('Não foi possível carregar os filtros. Tente novamente.');
    contador.textContent = 'Listagem indisponível';
    document.getElementById('btn-tentar-novamente').addEventListener('click', () => location.reload());
    return;
  }

  // Restaura filtros compartilhados pela URL, inclusive valores com acentos e nomes.
  const url = new URLSearchParams(location.search);
  const normalizar = (valor) => valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  nomes.forEach((nome) => {
    const valor = url.get(nome) || '';
    if (!valor) return;
    const opcao = [...filtros[nome].options].find((item) =>
      normalizar(item.value) === normalizar(valor) || normalizar(item.text) === normalizar(valor));
    if (!opcao) filtros[nome].add(new Option(valor, valor));
    filtros[nome].value = opcao ? opcao.value : valor;
  });
  busca.value = buscaGlobal.value = url.get('busca') || '';
  const campo = url.get('ordenarPor') || 'criacao';
  const ordem = url.get('ordem') || (['criacao', 'prioridade'].includes(campo) ? 'desc' : 'asc');
  const valorOrdenacao = campo + '-' + ordem;
  if ([...ordenar.options].some((opcao) => opcao.value === valorOrdenacao)) ordenar.value = valorOrdenacao;
  Object.values(filtros).forEach((filtro) => filtro.addEventListener('change', carregar));
  ordenar.addEventListener('change', carregar);
  [busca, buscaGlobal].forEach((input) => input.addEventListener('input', () => {
    busca.value = buscaGlobal.value = input.value;
    clearTimeout(atraso);
    atraso = setTimeout(carregar, 300);
  }));
  document.getElementById('btn-nova-demanda').addEventListener('click', () => { location.href = 'demanda-cadastro.html'; });
  document.getElementById('btn-tentar-novamente').addEventListener('click', carregar);
  await carregar();
});
