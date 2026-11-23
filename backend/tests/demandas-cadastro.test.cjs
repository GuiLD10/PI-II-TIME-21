/**
 * Autor: Mateus Giroto Mergulhão
 * Testes de POST /demandas e GET /projetos por HTTP, sem biblioteca de testes externa.
 */
const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');

// Todas as rotas (menos o login) exigem usuário logado: os testes entram como Administrador (USR-001).
const fetch = (url, opcoes = {}) =>
  globalThis.fetch(url, { ...opcoes, headers: { 'X-Usuario-Id': 'USR-001', ...opcoes.headers } });
const app = require('../dist/app').default;

let servidor;
let endereco;

before(async () => {
  // A porta 0 escolhe uma porta livre, sem interferir no servidor de desenvolvimento.
  servidor = app.listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  endereco = `http://127.0.0.1:${servidor.address().port}`;
});

after(async () => {
  if (servidor) await new Promise((resolve) => servidor.close(resolve));
  // Fecha as conexões com o MySQL para o teste terminar.
  await require('../dist/database/conexao').encerrarConexao();
});

// Corpo válido mínimo; cada teste muda só o campo que quer conferir.
const demandaValida = {
  titulo: 'Criar tela de relatórios',
  descricao: 'Tela com resumo mensal das demandas.',
  tipo: 'Tarefa',
  prioridade: 'Alta',
  projeto: 'demandtrack-web',
};

async function cadastrar(corpo, rota = '/demandas') {
  const resposta = await fetch(endereco + rota, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
  return { status: resposta.status, corpo: await resposta.json() };
}

async function totalDeDemandas() {
  const resposta = await fetch(endereco + '/demandas');
  return (await resposta.json()).total;
}

// Mesma regra do servidor: data de hoje em São Paulo no formato AAAA-MM-DD.
function hoje() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
}

test('GET /projetos lista os projetos pré-cadastrados', async () => {
  const resposta = await fetch(endereco + '/projetos');
  const corpo = await resposta.json();
  assert.equal(resposta.status, 200);
  assert.equal(corpo.total, 2);
  assert.equal(corpo.dados.length, corpo.total);
  // Os projetos vêm do banco em ordem alfabética de nome.
  assert.deepEqual(corpo.dados.map((projeto) => projeto.id), ['demandtrack-api', 'demandtrack-web']);
  corpo.dados.forEach((projeto) => {
    assert.deepEqual(Object.keys(projeto).sort(), ['descricao', 'equipeIds', 'id', 'liderId', 'nome']);
  });
});

test('GET /api/projetos também funciona', async () => {
  const resposta = await fetch(endereco + '/api/projetos');
  assert.equal(resposta.status, 200);
});

test('POST /demandas cria a demanda com 201 e define status e datas no servidor', async () => {
  const antes = await totalDeDemandas();
  const resposta = await cadastrar({
    ...demandaValida,
    responsavel: 'Marcelo',
    prazo: '2026-12-15',
    // Estes campos devem ser ignorados pelo servidor.
    id: 'DEM-0001',
    status: 'concluida',
    criacao: '2000-01-01',
    atualizacao: '2000-01-01',
  });
  const demanda = resposta.corpo.dados;
  assert.equal(resposta.status, 201);
  assert.match(demanda.id, /^DEM-\d{4}$/);
  assert.notEqual(demanda.id, 'DEM-0001');
  assert.equal(demanda.titulo, demandaValida.titulo);
  assert.equal(demanda.tipo, 'tarefa');
  assert.equal(demanda.prioridade, 'alta');
  assert.equal(demanda.status, 'aberta');
  assert.equal(demanda.criacao, hoje());
  assert.equal(demanda.atualizacao, hoje());
  assert.equal(demanda.projeto, 'DemandTrack Web');
  assert.equal(demanda.projetoId, 'demandtrack-web');
  assert.equal(demanda.responsavel, 'Marcelo');
  assert.equal(demanda.responsavelId, 'USR-004');
  assert.equal(demanda.prazo, '2026-12-15');
  assert.equal(await totalDeDemandas(), antes + 1);
});

test('A demanda criada aparece nas consultas da API', async () => {
  const criada = (await cadastrar(demandaValida)).corpo.dados;
  const resposta = await fetch(endereco + '/demandas/' + criada.id);
  assert.equal(resposta.status, 200);
  assert.deepEqual((await resposta.json()).dados, criada);
});

test('Cada demanda criada recebe um ID diferente', async () => {
  const primeira = (await cadastrar(demandaValida)).corpo.dados;
  const segunda = (await cadastrar(demandaValida)).corpo.dados;
  assert.notEqual(primeira.id, segunda.id);
});

test('POST /demandas aceita rótulos com acento, maiúsculas e nome do projeto', async () => {
  const resposta = await cadastrar({
    titulo: '  Atualizar guia da API  ',
    descricao: 'Documentar as novas rotas.',
    tipo: 'DOCUMENTAÇÃO',
    prioridade: 'crítica',
    projeto: 'DemandTrack API',
    responsavel: 'USR-002',
  });
  assert.equal(resposta.status, 201);
  assert.equal(resposta.corpo.dados.titulo, 'Atualizar guia da API');
  assert.equal(resposta.corpo.dados.tipo, 'documentacao');
  assert.equal(resposta.corpo.dados.prioridade, 'critica');
  assert.equal(resposta.corpo.dados.projetoId, 'demandtrack-api');
  assert.equal(resposta.corpo.dados.responsavel, 'Mateus');
});

test('Responsável em branco ou ausente e prazo ausente ficam como null', async () => {
  const semCampos = await cadastrar(demandaValida);
  const emBranco = await cadastrar({ ...demandaValida, responsavel: '', prazo: '  ' });
  [semCampos, emBranco].forEach((resposta) => {
    assert.equal(resposta.status, 201);
    assert.equal(resposta.corpo.dados.responsavel, null);
    assert.equal(resposta.corpo.dados.responsavelId, null);
    assert.equal(resposta.corpo.dados.prazo, null);
  });
});

test('POST /api/demandas também funciona', async () => {
  const resposta = await cadastrar(demandaValida, '/api/demandas');
  assert.equal(resposta.status, 201);
});

test('POST /demandas retorna 400 e não cria nada para dados inválidos', async () => {
  const antes = await totalDeDemandas();
  const { titulo, ...semTitulo } = demandaValida;
  const casos = [
    [semTitulo, 'Informe o título.'],
    [{ ...demandaValida, titulo: '   ' }, 'Informe o título.'],
    [{ ...demandaValida, titulo: 123 }, 'Informe o título.'],
    [{ ...demandaValida, titulo: 'a'.repeat(151) }, 'O título deve ter no máximo 150 caracteres.'],
    [{ ...demandaValida, descricao: '' }, 'Informe a descrição.'],
    [{ ...demandaValida, tipo: undefined }, 'Informe o tipo.'],
    [{ ...demandaValida, tipo: 'Epico' }, 'Tipo inválido. Use Tarefa, Defeito, Melhoria ou Documentação.'],
    [{ ...demandaValida, prioridade: undefined }, 'Informe a prioridade.'],
    [{ ...demandaValida, prioridade: 'Urgente' }, 'Prioridade inválida. Use Crítica, Alta, Média ou Baixa.'],
    [{ ...demandaValida, projeto: undefined }, 'Informe o projeto.'],
    [{ ...demandaValida, projeto: 'projeto-inexistente' }, 'O projeto informado não existe.'],
    [{ ...demandaValida, responsavel: 'Fulano' }, 'O responsável informado não existe.'],
    [{ ...demandaValida, responsavel: 42 }, 'O campo responsavel deve ser um texto.'],
    [{ ...demandaValida, prazo: '15/12/2026' }, 'Prazo inválido. Use o formato AAAA-MM-DD, com uma data existente.'],
    [{ ...demandaValida, prazo: '2026-02-30' }, 'Prazo inválido. Use o formato AAAA-MM-DD, com uma data existente.'],
    [{ ...demandaValida, prazo: 20261215 }, 'O campo prazo deve ser um texto.'],
    [{}, 'Informe o título.'],
    [[], 'Envie um objeto JSON com os dados da demanda.'],
        [null, 'JSON inválido.'],
  ];
  for (const [corpo, mensagem] of casos) {
    const resposta = await cadastrar(corpo);
    assert.equal(resposta.status, 400, mensagem);
    assert.deepEqual(resposta.corpo, { erro: mensagem });
  }
  assert.equal(await totalDeDemandas(), antes);
});

// USR-005 (teste@gmail.com) só está na equipe do DemandTrack Web: não pode ser responsável no DemandTrack API,
// senão ficaria com uma demanda que não consegue ver nem mover (item 2.1.3).
test('O responsável precisa ser da equipe do projeto da demanda (cadastro e edição)', async () => {
  const mensagem = 'O responsável precisa fazer parte da equipe do projeto da demanda.';
  const antes = await totalDeDemandas();
  const foraDoProjeto = await cadastrar({ ...demandaValida, projeto: 'demandtrack-api', responsavel: 'USR-005' });
  assert.equal(foraDoProjeto.status, 400);
  assert.deepEqual(foraDoProjeto.corpo, { erro: mensagem });
  assert.equal(await totalDeDemandas(), antes);

  const naEquipe = await cadastrar({ ...demandaValida, projeto: 'demandtrack-web', responsavel: 'USR-005' });
  assert.equal(naEquipe.status, 201);
  assert.equal(naEquipe.corpo.dados.responsavelId, 'USR-005');

  // Na edição a regra é a mesma.
  const criada = await cadastrar({ ...demandaValida, projeto: 'demandtrack-api' });
  const edicao = await fetch(endereco + '/demandas/' + criada.corpo.dados.id, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...demandaValida, responsavel: 'USR-005' }),
  });
  assert.equal(edicao.status, 400);
  assert.deepEqual(await edicao.json(), { erro: mensagem });
});

test('POST /demandas sem corpo retorna 400', async () => {
  const resposta = await fetch(endereco + '/demandas', { method: 'POST' });
  assert.equal(resposta.status, 400);
  assert.equal(typeof (await resposta.json()).erro, 'string');
});

test('POST /demandas devolve JSON com erro 400 quando o JSON enviado está quebrado', async () => {
  const resposta = await fetch(endereco + '/demandas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"titulo":',
  });
  assert.equal(resposta.status, 400);
  assert.deepEqual(await resposta.json(), { erro: 'JSON inválido.' });
});

test('Não existe rota DELETE para demandas', async () => {
  const resposta = await fetch(endereco + '/demandas/DEM-0231', { method: 'DELETE' });
  assert.equal(resposta.status, 404);
});
