/**
 * demanda-cadastro.js — Tela de Cadastro/Edição de Demandas
 *
 * Validações implementadas:
 * - Título obrigatório (mínimo de 5 caracteres)
 * - Descrição obrigatória (mínimo de 10 caracteres)
 * - Seleção obrigatória de Tipo (valores válidos: Tarefa, Defeito, Melhoria, Documentação)
 * - Seleção obrigatória de Prioridade (valores válidos: Baixa, Média, Alta, Crítica)
 * - Seleção obrigatória do Projeto Associado
 * - Prazo opcional; quando informado (ou alterado), não pode ser anterior à data atual
 *
 * Integração com a API:
 * - GET /projetos e GET /usuarios preenchem os campos Projeto e Responsável
 * - Sem ?id= na URL: cadastro, enviado para POST /demandas
 * - Com ?id=DEM-0231 na URL: edição, carrega GET /demandas/:id e envia para PUT /demandas/:id
 * - O status não aparece aqui: toda demanda nova começa "Aberta" e muda na tela de detalhes
 *
 * Autor: Mateus Giroto Mergulhão
 */

document.addEventListener('DOMContentLoaded', async () => {
  const { requisitar, rotulos } = window.DemandasAPI;

  // ============================================================
  // Referências dos elementos do formulário
  // ============================================================
  const formDemanda = document.getElementById('form-demanda');
  const titulo = document.getElementById('titulo');
  const descricao = document.getElementById('descricao');
  const tipo = document.getElementById('tipo');
  const prioridade = document.getElementById('prioridade');
  const projeto = document.getElementById('projeto');
  const responsavel = document.getElementById('responsavel');
  const prazo = document.getElementById('prazo');
  const botaoSalvar = document.getElementById('btn-salvar');

  // Referências dos elementos de mensagem de erro
  const erroTitulo = document.getElementById('erro-titulo');
  const erroDescricao = document.getElementById('erro-descricao');
  const erroTipo = document.getElementById('erro-tipo');
  const erroPrioridade = document.getElementById('erro-prioridade');
  const erroProjeto = document.getElementById('erro-projeto');
  const erroPrazo = document.getElementById('erro-prazo');
  const mensagemSucesso = document.getElementById('mensagem-sucesso');
  const mensagemErro = document.getElementById('mensagem-erro');

  if (!formDemanda) return;

  // Com ?id= na URL a tela funciona como edição.
  const idEdicao = new URLSearchParams(location.search).get('id');
  // Prazo que a demanda já tinha (na edição): um prazo antigo pode ser mantido.
  let prazoOriginal = '';

  // ============================================================
  // Listas de valores válidos (Regras de negócio do PI2)
  // ============================================================
  const tiposValidos = ['Tarefa', 'Defeito', 'Melhoria', 'Documentação'];
  const prioridadesValidas = ['Baixa', 'Média', 'Alta', 'Crítica'];

  // Trava o formulário e mostra uma mensagem (ex.: sem permissão ou API fora do ar).
  function bloquear(mensagem) {
    mensagemErro.textContent = mensagem;
    formDemanda.querySelectorAll('input, textarea, select, button').forEach((campo) => { campo.disabled = true; });
  }

  // ============================================================
  // Carrega projetos, responsáveis e (na edição) a demanda
  // ============================================================
  try {
    const [projetos, usuarios] = await Promise.all([requisitar('/projetos'), requisitar('/usuarios')]);

    // A API já devolve só os projetos que o usuário logado pode ver.
    projeto.replaceChildren(new Option('Selecione o projeto', ''),
      ...projetos.dados.map((item) => new Option(item.nome, item.id)));
    projeto.options[0].disabled = true;

    // Responsável: só quem pode ver o projeto escolhido (a equipe dele, ou um Administrador).
    // A mesma regra é conferida no servidor. Mantém a escolha atual se ela ainda for válida.
    function preencherResponsaveis(projetoId) {
      const escolhido = responsavel.value;
      const daEquipe = usuarios.dados.filter((item) =>
        item.perfil === 'Administrador' || item.projetoIds.includes(projetoId));
      responsavel.replaceChildren(new Option('Não atribuído', ''),
        ...daEquipe.map((item) => new Option(item.nome + ' — ' + item.perfil, item.id)));
      responsavel.value = daEquipe.some((item) => item.id === escolhido) ? escolhido : '';
    }
    preencherResponsaveis('');
    projeto.addEventListener('change', () => preencherResponsaveis(projeto.value));

    if (idEdicao) {
      const { dados: demanda, permissoes } = await requisitar('/demandas/' + encodeURIComponent(idEdicao));
      document.getElementById('titulo-pagina').textContent = 'Editar Demanda ' + demanda.id;
      document.getElementById('breadcrumb-atual').textContent = 'Editar ' + demanda.id;
      document.title = 'Editar ' + demanda.id + ' — DemandTrack';

      // Preenche o formulário com os dados atuais.
      titulo.value = demanda.titulo;
      descricao.value = demanda.descricao;
      tipo.value = rotulos.tipo[demanda.tipo];
      prioridade.value = rotulos.prioridade[demanda.prioridade];
      projeto.value = demanda.projetoId;
      projeto.disabled = true; // o projeto não muda depois de criado
      preencherResponsaveis(demanda.projetoId);
      responsavel.value = demanda.responsavelId || '';
      prazo.value = prazoOriginal = demanda.prazo || '';

      if (!permissoes.editar) {
        bloquear('Seu perfil não pode editar esta demanda, ou ela já foi concluída/cancelada.');
      }
    } else if (window.Sessao.usuario().perfil === 'Membro da Equipe') {
      bloquear('O perfil Membro da Equipe não pode cadastrar demandas.');
    }
  } catch (erro) {
    // Mostra o erro devolvido pela API (ex.: 404 demanda não encontrada) na própria tela.
    bloquear(erro.message);
    return;
  }

  // ============================================================
  // Validação e envio ao submeter o formulário
  // ============================================================
  formDemanda.addEventListener('submit', async (evento) => {
    // O envio é sempre feito pelo JavaScript (fetch), nunca pelo formulário padrão.
    evento.preventDefault();
    let formularioValido = true;

    // Limpa mensagens anteriores
    erroTitulo.textContent = '';
    erroDescricao.textContent = '';
    erroTipo.textContent = '';
    erroPrioridade.textContent = '';
    erroProjeto.textContent = '';
    erroPrazo.textContent = '';
    mensagemSucesso.textContent = '';
    mensagemErro.textContent = '';

    // 1. Validação do Título
    if (titulo.value.trim() === '') {
      erroTitulo.textContent = 'Digite o título da demanda.';
      formularioValido = false;
    } else if (titulo.value.trim().length < 5) {
      erroTitulo.textContent = 'O título deve ter pelo menos 5 caracteres.';
      formularioValido = false;
    }

    // 2. Validação da Descrição
    if (descricao.value.trim() === '') {
      erroDescricao.textContent = 'Digite a descrição da demanda.';
      formularioValido = false;
    } else if (descricao.value.trim().length < 10) {
      erroDescricao.textContent = 'A descrição deve ter pelo menos 10 caracteres.';
      formularioValido = false;
    }

    // 3. Validação do Tipo
    if (tipo.value === '' || !tiposValidos.includes(tipo.value)) {
      erroTipo.textContent = 'Selecione um tipo válido (Tarefa, Defeito, Melhoria ou Documentação).';
      formularioValido = false;
    }

    // 4. Validação da Prioridade
    if (prioridade.value === '' || !prioridadesValidas.includes(prioridade.value)) {
      erroPrioridade.textContent = 'Selecione uma prioridade válida (Baixa, Média, Alta ou Crítica).';
      formularioValido = false;
    }

    // 5. Validação do Projeto
    if (projeto.value === '') {
      erroProjeto.textContent = 'Selecione o projeto associado.';
      formularioValido = false;
    }

    // 6. Validação do Prazo (opcional; se for novo ou alterado, não pode ser no passado)
    if (prazo.value !== '' && prazo.value !== prazoOriginal) {
      // Obter data atual zerando horário para comparação correta
      const dataHoje = new Date();
      dataHoje.setHours(0, 0, 0, 0);

      // Converter valor digitado em data (ajustando fuso)
      const partesData = prazo.value.split('-');
      const dataPrazo = new Date(partesData[0], partesData[1] - 1, partesData[2]);

      if (dataPrazo < dataHoje) {
        erroPrazo.textContent = 'A data de prazo não pode ser anterior à data de hoje.';
        formularioValido = false;
      }
    }

    // Impedir envio se algum campo for inválido
    if (!formularioValido) return;

    // Dados no formato esperado pela API. O feriado é conferido no servidor (API externa).
    const corpo = {
      titulo: titulo.value.trim(),
      descricao: descricao.value.trim(),
      tipo: tipo.value,
      prioridade: prioridade.value,
      projeto: projeto.value,
      responsavel: responsavel.value,
      prazo: prazo.value,
    };

    botaoSalvar.disabled = true;
    try {
      const caminho = idEdicao ? '/demandas/' + encodeURIComponent(idEdicao) : '/demandas';
      const resposta = await requisitar(caminho, {
        method: idEdicao ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(corpo),
      });
      mensagemSucesso.textContent = 'Demanda salva com sucesso! Abrindo os detalhes…';
      // Depois de salvar, abre a demanda gravada no banco.
      setTimeout(() => {
        location.href = 'demanda-detalhes.html?id=' + encodeURIComponent(resposta.dados.id);
      }, 800);
    } catch (erro) {
      // Erros da API (400, 403, 503...) aparecem na tela, não só no console.
      mensagemErro.textContent = erro.message;
      botaoSalvar.disabled = false;
    }
  });

});
