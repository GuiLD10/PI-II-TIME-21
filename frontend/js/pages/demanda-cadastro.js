/**
 * demanda-cadastro.js — Validações da tela de Cadastro/Edição de Demandas
 *
 * Validações implementadas:
 * - Título obrigatório (mínimo de 5 caracteres)
 * - Descrição obrigatória (mínimo de 10 caracteres)
 * - Seleção obrigatória de Tipo (valores válidos: Tarefa, Defeito, Melhoria, Documentação)
 * - Seleção obrigatória de Prioridade (valores válidos: Baixa, Média, Alta, Crítica)
 * - Seleção obrigatória de Status (valores válidos previstos)
 * - Seleção obrigatória do Projeto Associado
 * - Data de prazo obrigatória e não inferior à data atual
 *
 * Autor: Mateus Giroto Mergulhão
 */

document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // Referências dos elementos do formulário
  // ============================================================
  const formDemanda = document.getElementById('form-demanda');
  const titulo = document.getElementById('titulo');
  const descricao = document.getElementById('descricao');
  const tipo = document.getElementById('tipo');
  const prioridade = document.getElementById('prioridade');
  const status = document.getElementById('status');
  const projeto = document.getElementById('projeto');
  const prazo = document.getElementById('prazo');

  // Referências dos elementos de mensagem de erro
  const erroTitulo = document.getElementById('erro-titulo');
  const erroDescricao = document.getElementById('erro-descricao');
  const erroTipo = document.getElementById('erro-tipo');
  const erroPrioridade = document.getElementById('erro-prioridade');
  const erroStatus = document.getElementById('erro-status');
  const erroProjeto = document.getElementById('erro-projeto');
  const erroPrazo = document.getElementById('erro-prazo');
  const mensagemSucesso = document.getElementById('mensagem-sucesso');

  if (!formDemanda) return;

  // ============================================================
  // Listas de valores válidos (Regras de negócio do PI2)
  // ============================================================
  const tiposValidos = ['Tarefa', 'Defeito', 'Melhoria', 'Documentação'];
  const prioridadesValidas = ['Baixa', 'Média', 'Alta', 'Crítica'];
  const statusValidos = ['Aberta', 'Em andamento', 'Em revisão', 'Concluída', 'Cancelada'];

  // ============================================================
  // Validação ao submeter o formulário
  // ============================================================
  formDemanda.addEventListener('submit', (evento) => {
    let formularioValido = true;

    // Limpa mensagens anteriores
    erroTitulo.textContent = '';
    erroDescricao.textContent = '';
    erroTipo.textContent = '';
    erroPrioridade.textContent = '';
    erroStatus.textContent = '';
    erroProjeto.textContent = '';
    erroPrazo.textContent = '';
    if (mensagemSucesso) mensagemSucesso.textContent = '';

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

    // 5. Validação do Status
    if (status.value === '' || !statusValidos.includes(status.value)) {
      erroStatus.textContent = 'Selecione um status válido.';
      formularioValido = false;
    }

    // 6. Validação do Projeto
    if (projeto.value === '') {
      erroProjeto.textContent = 'Selecione o projeto associado.';
      formularioValido = false;
    }

    // 7. Validação do Prazo
    if (prazo.value === '') {
      erroPrazo.textContent = 'Selecione uma data de prazo.';
      formularioValido = false;
    } else {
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
    if (!formularioValido) {
      evento.preventDefault();
    } else {
      // Prevenir envio de formulário padrão para demonstração visual de sucesso
      evento.preventDefault();
      if (mensagemSucesso) {
        mensagemSucesso.textContent = 'Demanda salva com sucesso!';
      }
    }
  });

});