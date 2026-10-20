/**
 * Autor: Marcelo França Michelino de Oliveira
 * Testes do dashboard: regras de cálculo do service e a rota GET /api/dashboard por HTTP.
 */
const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('../dist/app').default;
const { montarDashboard } = require('../dist/services/dashboard.service');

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
});

// Demanda completa; cada teste muda só os campos que quer conferir.
let sequencia = 0;
function demanda(campos = {}) {
  sequencia += 1;
  return {
    id: 'DEM-' + String(sequencia).padStart(4, '0'),
    titulo: 'Demanda de teste ' + sequencia,
    descricao: 'Descrição de teste.',
    tipo: 'tarefa',
    prioridade: 'media',
    status: 'aberta',
    projeto: 'DemandTrack Web',
    projetoId: 'demandtrack-web',
    responsavel: null,
    responsavelId: null,
    criadorId: 'usuario-teste',
    criacao: '2026-09-01',
    atualizacao: '2026-09-01',
    prazo: null,
    ...campos,
  };
}

const ids = (lista) => lista.map((d) => d.id);

test('resumo conta o total, cada status e as críticas ainda em aberto', () => {
  const { resumo } = montarDashboard([
    demanda({ status: 'andamento', prioridade: 'critica' }),
    demanda({ status: 'andamento' }),
    demanda({ status: 'revisao' }),
    demanda({ status: 'concluida', prioridade: 'critica' }),
    demanda({ status: 'cancelada', prioridade: 'critica' }),
    demanda({ status: 'aberta', prioridade: 'critica' }),
  ]);

  assert.deepEqual(resumo, {
    total: 6,
    emAndamento: 2,
    emRevisao: 1,
    concluidas: 1,
    criticasEmAberto: 2, // concluída e cancelada não contam
  });
});

test('distribuição por status e tipo traz todas as chaves, mesmo com zero, e percentual com uma casa', () => {
  const dados = montarDashboard([
    demanda({ status: 'aberta', tipo: 'defeito' }),
    demanda({ status: 'aberta', tipo: 'defeito' }),
    demanda({ status: 'concluida', tipo: 'melhoria' }),
  ]);

  assert.deepEqual(dados.porStatus.map((i) => i.chave), ['aberta', 'andamento', 'revisao', 'concluida', 'cancelada']);
  assert.deepEqual(dados.porTipo.map((i) => i.chave), ['tarefa', 'defeito', 'melhoria', 'documentacao']);

  const aberta = dados.porStatus.find((i) => i.chave === 'aberta');
  assert.equal(aberta.quantidade, 2);
  assert.equal(aberta.percentual, 66.7);

  const tarefa = dados.porTipo.find((i) => i.chave === 'tarefa');
  assert.deepEqual(tarefa, { chave: 'tarefa', quantidade: 0, percentual: 0 });
});

test('sem demandas, o dashboard vem zerado e sem divisão por zero', () => {
  const dados = montarDashboard([]);

  assert.equal(dados.resumo.total, 0);
  assert.ok(dados.porStatus.every((i) => i.quantidade === 0 && i.percentual === 0));
  assert.deepEqual(dados.recentes, []);
  assert.deepEqual(dados.atencao, []);
});

test('recentes traz as 5 mais novas pela data de criação', () => {
  const lista = ['2026-08-01', '2026-08-15', '2026-08-03', '2026-08-30', '2026-08-10', '2026-08-20', '2026-08-05']
    .map((criacao) => demanda({ criacao }));

  const { recentes } = montarDashboard(lista);

  assert.deepEqual(recentes.map((d) => d.criacao), ['2026-08-30', '2026-08-20', '2026-08-15', '2026-08-10', '2026-08-05']);
});

test('atenção traz só críticas e altas em aberto, críticas primeiro e prazo mais próximo antes', () => {
  const altaSemPrazo = demanda({ prioridade: 'alta', prazo: null });
  const altaPrazoLonge = demanda({ prioridade: 'alta', prazo: '2026-10-30' });
  const criticaPrazoLonge = demanda({ prioridade: 'critica', prazo: '2026-11-15' });
  const altaPrazoPerto = demanda({ prioridade: 'alta', prazo: '2026-10-05' });
  const criticaPrazoPerto = demanda({ prioridade: 'critica', prazo: '2026-10-01' });
  const media = demanda({ prioridade: 'media', prazo: '2026-09-01' });
  const criticaConcluida = demanda({ prioridade: 'critica', status: 'concluida' });
  const altaCancelada = demanda({ prioridade: 'alta', status: 'cancelada' });

  const { atencao } = montarDashboard([
    altaSemPrazo, altaPrazoLonge, criticaPrazoLonge, altaPrazoPerto,
    criticaPrazoPerto, media, criticaConcluida, altaCancelada,
  ]);

  assert.deepEqual(ids(atencao), ids([
    criticaPrazoPerto, criticaPrazoLonge, altaPrazoPerto, altaPrazoLonge, altaSemPrazo,
  ]));
});

test('GET /api/dashboard responde com o mesmo cálculo da base em memória', async () => {
  const resposta = await fetch(endereco + '/api/dashboard');
  assert.equal(resposta.status, 200);

  const corpo = await resposta.json();
  assert.deepEqual(corpo, JSON.parse(JSON.stringify(montarDashboard())));

  // As contagens por status somam o total
  const soma = corpo.porStatus.reduce((total, item) => total + item.quantidade, 0);
  assert.equal(soma, corpo.resumo.total);
});

test('demanda cadastrada pelo POST /demandas aparece no dashboard', async () => {
  const antes = await (await fetch(endereco + '/api/dashboard')).json();

  const cadastro = await fetch(endereco + '/demandas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      titulo: 'Demanda criada no teste do dashboard',
      descricao: 'Confere a integração entre cadastro e dashboard.',
      tipo: 'Defeito',
      prioridade: 'Crítica',
      projeto: 'demandtrack-web',
    }),
  });
  assert.equal(cadastro.status, 201);
  const criada = (await cadastro.json()).dados;

  const depois = await (await fetch(endereco + '/api/dashboard')).json();
  assert.equal(depois.resumo.total, antes.resumo.total + 1);
  assert.equal(depois.resumo.criticasEmAberto, antes.resumo.criticasEmAberto + 1);
  assert.ok(ids(depois.atencao).includes(criada.id));
});
