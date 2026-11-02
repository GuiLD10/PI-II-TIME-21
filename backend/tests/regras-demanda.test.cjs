/**
 * Autor: Bruno Arias Alves Cruz
 * Testes das regras do escopo: login obrigatório, perfis, ciclo de vida do status,
 * cancelamento, edição, histórico de alterações e bloqueio de prazo em feriado.
 *
 * Usuários do banco (database/02-carga-inicial.sql):
 * USR-001 Administrador | USR-002 Líder (Web e API) | USR-004 Membro (Web e API) | USR-005 Membro (só Web)
 */
const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('../dist/app').default;

let servidor;
let endereco;

before(async () => {
  servidor = app.listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  endereco = `http://127.0.0.1:${servidor.address().port}`;
});

after(async () => {
  if (servidor) await new Promise((resolve) => servidor.close(resolve));
  await require('../dist/database/conexao').encerrarConexao();
});

// Faz uma requisição "logado" como o usuário informado e devolve status e corpo.
async function chamar(usuarioId, metodo, caminho, corpo) {
  const cabecalhos = { 'Content-Type': 'application/json' };
  if (usuarioId) cabecalhos['X-Usuario-Id'] = usuarioId;
  const resposta = await fetch(endereco + caminho, {
    method: metodo, headers: cabecalhos, body: corpo ? JSON.stringify(corpo) : undefined,
  });
  return { status: resposta.status, corpo: await resposta.json() };
}

// Cria uma demanda nova como Líder, atribuída ao Membro USR-004.
async function novaDemanda() {
  const resposta = await chamar('USR-002', 'POST', '/demandas', {
    titulo: 'Demanda do teste de regras', descricao: 'Criada pelos testes automáticos.',
    tipo: 'Tarefa', prioridade: 'Média', projeto: 'demandtrack-web', responsavel: 'USR-004',
  });
  assert.equal(resposta.status, 201);
  return resposta.corpo.dados;
}

const mudarStatus = (usuarioId, id, status) => chamar(usuarioId, 'PATCH', '/demandas/' + id + '/status', { status });

test('Sem login as rotas respondem 401', async () => {
  const resposta = await chamar(null, 'GET', '/demandas');
  assert.equal(resposta.status, 401);
  assert.equal(resposta.corpo.erro, 'Faça login para continuar.');
});

test('Membro só vê as demandas dos projetos dele', async () => {
  const resposta = await chamar('USR-005', 'GET', '/demandas');
  assert.equal(resposta.status, 200);
  assert.ok(resposta.corpo.dados.every((demanda) => demanda.projetoId === 'demandtrack-web'));
  // DEM-0198 é do projeto API, ao qual o USR-005 não pertence.
  assert.equal((await chamar('USR-005', 'GET', '/demandas/DEM-0198')).status, 403);
});

test('Membro não pode cadastrar demandas', async () => {
  const resposta = await chamar('USR-004', 'POST', '/demandas', {
    titulo: 'Tentativa do membro', descricao: 'Não deve ser criada.', tipo: 'Tarefa', prioridade: 'Baixa', projeto: 'demandtrack-web',
  });
  assert.equal(resposta.status, 403);
});

test('Ciclo de vida: não conclui direto de Em andamento nem volta para Aberta', async () => {
  const demanda = await novaDemanda();
  assert.equal(demanda.status, 'aberta');
  assert.equal((await mudarStatus('USR-002', demanda.id, 'andamento')).status, 200);
  assert.equal((await mudarStatus('USR-002', demanda.id, 'concluida')).status, 400);
  assert.equal((await mudarStatus('USR-002', demanda.id, 'aberta')).status, 400);
  assert.equal((await mudarStatus('USR-002', demanda.id, 'revisao')).status, 200);
  assert.equal((await mudarStatus('USR-002', demanda.id, 'andamento')).status, 200); // revisão volta para andamento
  assert.equal((await mudarStatus('USR-002', demanda.id, 'revisao')).status, 200);
  const concluida = await mudarStatus('USR-002', demanda.id, 'concluida');
  assert.equal(concluida.status, 200);
  assert.equal(concluida.corpo.dados.status, 'concluida');
  // Concluída não pode ser cancelada.
  assert.equal((await mudarStatus('USR-001', demanda.id, 'cancelada')).status, 400);
});

test('Membro só avança a própria demanda até Em revisão e não cancela', async () => {
  const demanda = await novaDemanda(); // atribuída ao USR-004
  assert.equal((await mudarStatus('USR-005', demanda.id, 'andamento')).status, 403); // não é dele
  assert.equal((await mudarStatus('USR-004', demanda.id, 'andamento')).status, 200);
  assert.equal((await mudarStatus('USR-004', demanda.id, 'cancelada')).status, 403);
  assert.equal((await mudarStatus('USR-004', demanda.id, 'revisao')).status, 200);
  assert.equal((await mudarStatus('USR-004', demanda.id, 'concluida')).status, 403);
});

test('Cancelar não apaga: a demanda continua consultável e o histórico registra tudo', async () => {
  const demanda = await novaDemanda();
  await mudarStatus('USR-002', demanda.id, 'andamento');
  assert.equal((await mudarStatus('USR-002', demanda.id, 'cancelada')).status, 200);

  const consulta = await chamar('USR-001', 'GET', '/demandas/' + demanda.id);
  assert.equal(consulta.status, 200);
  assert.equal(consulta.corpo.dados.status, 'cancelada');
  assert.deepEqual(consulta.corpo.permissoes, { editar: false, cancelar: false, proximosStatus: [] });

  const historico = (await chamar('USR-001', 'GET', '/demandas/' + demanda.id + '/historico')).corpo.dados;
  assert.deepEqual(historico.map((item) => [item.campo, item.valorAnterior, item.valorNovo, item.usuario]), [
    ['status', 'aberta', 'andamento', 'Mateus'],
    ['status', 'andamento', 'cancelada', 'Mateus'],
  ]);
});

test('Editar muda responsável, prioridade e prazo e registra no histórico', async () => {
  const demanda = await novaDemanda();
  const resposta = await chamar('USR-001', 'PUT', '/demandas/' + demanda.id, {
    titulo: 'Título editado', descricao: demanda.descricao, tipo: 'Defeito', prioridade: 'Crítica',
    responsavel: 'USR-002', prazo: '2026-12-15',
  });
  assert.equal(resposta.status, 200);
  assert.equal(resposta.corpo.dados.titulo, 'Título editado');
  assert.equal(resposta.corpo.dados.prioridade, 'critica');
  assert.equal(resposta.corpo.dados.responsavel, 'Mateus');

  const historico = (await chamar('USR-001', 'GET', '/demandas/' + demanda.id + '/historico')).corpo.dados;
  assert.deepEqual(historico.map((item) => item.campo), ['prioridade', 'responsavel', 'prazo']);
  assert.equal(historico[1].valorAnterior, 'Marcelo');
  assert.equal(historico[1].valorNovo, 'Mateus');

  // Membro não edita.
  assert.equal((await chamar('USR-004', 'PUT', '/demandas/' + demanda.id, { titulo: 'x' })).status, 403);
});

test('Prazo em feriado nacional é recusado no cadastro e na edição (API externa)', async () => {
  const corpo = {
    titulo: 'Entrega no Natal', descricao: 'O prazo cai em feriado.', tipo: 'Tarefa', prioridade: 'Alta',
    projeto: 'demandtrack-web', prazo: '2026-12-25',
  };
  const cadastro = await chamar('USR-001', 'POST', '/demandas', corpo);
  assert.equal(cadastro.status, 400);
  assert.match(cadastro.corpo.erro, /feriado nacional/);

  const demanda = await novaDemanda();
  const edicao = await chamar('USR-001', 'PUT', '/demandas/' + demanda.id, { ...corpo, prazo: '2026-11-15' });
  assert.equal(edicao.status, 400);
  assert.match(edicao.corpo.erro, /Proclamação da República/);
});
