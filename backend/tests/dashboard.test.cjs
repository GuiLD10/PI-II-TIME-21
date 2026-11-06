/**
 * Autor: Marcelo França Michelino de Oliveira
 * Testes do dashboard: regras de cálculo do service e a rota GET /api/dashboard por HTTP.
 */
const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');

// Todas as rotas (menos o login) exigem usuário logado: os testes entram como Administrador (USR-001).
const fetch = (url, opcoes = {}) =>
  globalThis.fetch(url, { ...opcoes, headers: { 'X-Usuario-Id': 'USR-001', ...opcoes.headers } });
const app = require('../dist/app').default;
const { montarDashboard, carregarDashboard } = require('../dist/services/dashboard.service');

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

// Data fixa nos cálculos de prazo, para o resultado não depender do dia em que o teste roda.
const HOJE = '2026-10-01';

const PROJETOS = [
  { id: 'demandtrack-web', nome: 'DemandTrack Web', descricao: '', liderId: 'USR-002' },
  { id: 'demandtrack-api', nome: 'DemandTrack API', descricao: '', liderId: 'USR-002' },
];

function dashboard(demandas) {
  return montarDashboard(demandas, HOJE, PROJETOS);
}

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

test('resumo conta total, em aberto, cada status, críticas, atrasadas e as que vencem em 7 dias', () => {
  const { resumo } = dashboard([
    demanda({ status: 'andamento', prioridade: 'critica', prazo: '2026-09-20' }), // atrasada
    demanda({ status: 'andamento', prazo: '2026-10-01' }), // vence hoje
    demanda({ status: 'revisao', prazo: '2026-10-08' }), // vence em 7 dias
    demanda({ status: 'aberta', prazo: '2026-10-09' }), // fora da janela de 7 dias
    demanda({ status: 'concluida', prioridade: 'critica', prazo: '2026-09-01' }), // concluída não atrasa
    demanda({ status: 'cancelada', prioridade: 'critica', prazo: '2026-09-01' }),
    demanda({ status: 'aberta', prioridade: 'critica' }), // sem prazo
  ]);

  assert.deepEqual(resumo, {
    total: 7,
    emAberto: 5,
    emAndamento: 2,
    emRevisao: 1,
    concluidas: 1,
    criticasEmAberto: 2, // concluída e cancelada não contam
    atrasadas: 1,
    vencemEmBreve: 2,
  });
});

test('distribuição por status e tipo traz todas as chaves, mesmo com zero, e percentual com uma casa', () => {
  const dados = dashboard([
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
  const dados = dashboard([]);

  assert.equal(dados.resumo.total, 0);
  assert.ok(dados.porStatus.every((i) => i.quantidade === 0 && i.percentual === 0));
  assert.deepEqual(dados.porResponsavel, []);
  assert.deepEqual(dados.proximosPrazos, []);
  assert.deepEqual(dados.atencao, []);
  assert.ok(dados.porProjeto.every((p) => p.total === 0 && p.percentualConcluido === 0));
});

test('cada demanda informa quantos dias faltam para o prazo', () => {
  const { atencao } = dashboard([
    demanda({ prioridade: 'alta', prazo: '2026-09-29' }),
    demanda({ prioridade: 'alta', prazo: '2026-10-01' }),
    demanda({ prioridade: 'alta', prazo: '2026-11-01' }),
    demanda({ prioridade: 'alta', prazo: null }),
  ]);

  assert.deepEqual(atencao.map((d) => d.diasParaPrazo), [-2, 0, 31, null]);
});

test('próximos prazos traz só os 5 prazos em aberto que ainda não venceram, do mais próximo ao mais distante', () => {
  const lista = ['2026-10-20', '2026-10-02', '2026-11-15', '2026-10-01', '2026-10-10', '2026-12-01']
    .map((prazo) => demanda({ prazo }));
  lista.push(
    demanda({ prazo: '2026-09-30' }), // atrasada: fica na atenção
    demanda({ prazo: '2026-10-03', status: 'concluida' }),
    demanda({ prazo: null }),
  );

  const { proximosPrazos } = dashboard(lista);

  assert.deepEqual(proximosPrazos.map((d) => d.prazo), ['2026-10-01', '2026-10-02', '2026-10-10', '2026-10-20', '2026-11-15']);
});

test('atenção traz atrasadas de qualquer prioridade primeiro e depois críticas e altas em dia', () => {
  const baixaAtrasada = demanda({ prioridade: 'baixa', prazo: '2026-09-01' });
  const criticaAtrasada = demanda({ prioridade: 'critica', prazo: '2026-09-25' });
  const altaSemPrazo = demanda({ prioridade: 'alta', prazo: null });
  const altaPrazoLonge = demanda({ prioridade: 'alta', prazo: '2026-10-30' });
  const criticaPrazoLonge = demanda({ prioridade: 'critica', prazo: '2026-11-15' });
  const altaPrazoPerto = demanda({ prioridade: 'alta', prazo: '2026-10-05' });
  const media = demanda({ prioridade: 'media', prazo: '2026-10-02' });
  const criticaConcluida = demanda({ prioridade: 'critica', status: 'concluida', prazo: '2026-09-01' });
  const altaCancelada = demanda({ prioridade: 'alta', status: 'cancelada' });

  const { atencao } = dashboard([
    baixaAtrasada, criticaAtrasada, altaSemPrazo, altaPrazoLonge, criticaPrazoLonge,
    altaPrazoPerto, media, criticaConcluida, altaCancelada,
  ]);

  assert.deepEqual(ids(atencao), ids([
    criticaAtrasada, baixaAtrasada, criticaPrazoLonge, altaPrazoPerto, altaPrazoLonge, altaSemPrazo,
  ]));
});

test('carga por responsável conta só as em aberto, separa as atrasadas e deixa "sem responsável" por último', () => {
  const { porResponsavel } = dashboard([
    demanda({ responsavel: 'Mateus', prazo: '2026-09-01' }),
    demanda({ responsavel: 'Mateus' }),
    demanda({ responsavel: null }),
    demanda({ responsavel: null }),
    demanda({ responsavel: null }),
    demanda({ responsavel: 'Guilherme', prazo: '2026-09-15' }),
    demanda({ responsavel: 'Marcelo' }),
    demanda({ responsavel: 'Marcelo', status: 'concluida' }),
  ]);

  assert.deepEqual(porResponsavel, [
    { responsavel: 'Mateus', emAberto: 2, atrasadas: 1 },
    { responsavel: 'Guilherme', emAberto: 1, atrasadas: 1 },
    { responsavel: 'Marcelo', emAberto: 1, atrasadas: 0 },
    { responsavel: null, emAberto: 3, atrasadas: 0 },
  ]);
});

test('situação por projeto lista todos os projetos e calcula o progresso sem contar as canceladas', () => {
  const api = { projeto: 'DemandTrack API', projetoId: 'demandtrack-api' };
  const { porProjeto } = dashboard([
    demanda({ ...api, status: 'concluida' }),
    demanda({ ...api, status: 'concluida' }),
    demanda({ ...api, status: 'andamento', prazo: '2026-09-01' }),
    demanda({ ...api, status: 'cancelada' }),
  ]);

  assert.deepEqual(porProjeto, [
    { id: 'demandtrack-web', nome: 'DemandTrack Web', total: 0, emAberto: 0, atrasadas: 0, concluidas: 0, percentualConcluido: 0 },
    { id: 'demandtrack-api', nome: 'DemandTrack API', total: 4, emAberto: 1, atrasadas: 1, concluidas: 2, percentualConcluido: 66.7 },
  ]);
});

test('GET /api/dashboard responde com o mesmo cálculo feito com os dados do banco', async () => {
  const resposta = await fetch(endereco + '/api/dashboard');
  assert.equal(resposta.status, 200);

  const corpo = await resposta.json();
  // Mesmo cálculo feito direto pelo service, como Administrador (que vê todos os projetos).
  const admin = { id: 'USR-001', perfil: 'Administrador', projetoIds: [], liderDe: [] };
  assert.deepEqual(corpo, JSON.parse(JSON.stringify(await carregarDashboard(admin))));
  assert.match(corpo.hoje, /^\d{4}-\d{2}-\d{2}$/);

  // As contagens por status somam o total, e a carga por responsável soma as em aberto
  const somaStatus = corpo.porStatus.reduce((total, item) => total + item.quantidade, 0);
  assert.equal(somaStatus, corpo.resumo.total);
  const somaCarga = corpo.porResponsavel.reduce((total, item) => total + item.emAberto, 0);
  assert.equal(somaCarga, corpo.resumo.emAberto);
});

test('demanda cadastrada pelo POST /demandas aparece no dashboard', async () => {
  const antes = await (await fetch(endereco + '/api/dashboard')).json();

  // O prazo vence hoje (sempre entra nos próximos prazos). Se hoje for feriado nacional,
  // a API recusa o prazo (400) e o teste tenta o dia seguinte.
  let cadastro;
  for (let dias = 0; dias < 3; dias++) {
    const prazo = new Date(antes.hoje + 'T12:00:00Z');
    prazo.setUTCDate(prazo.getUTCDate() + dias);
    cadastro = await fetch(endereco + '/demandas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        titulo: 'Demanda criada no teste do dashboard',
        descricao: 'Confere a integração entre cadastro e dashboard.',
        tipo: 'Defeito',
        prioridade: 'Crítica',
        projeto: 'demandtrack-web',
        prazo: prazo.toISOString().slice(0, 10),
      }),
    });
    if (cadastro.status !== 400) break;
  }
  assert.equal(cadastro.status, 201);
  const criada = (await cadastro.json()).dados;

  const depois = await (await fetch(endereco + '/api/dashboard')).json();
  assert.equal(depois.resumo.total, antes.resumo.total + 1);
  assert.equal(depois.resumo.criticasEmAberto, antes.resumo.criticasEmAberto + 1);
  assert.ok(ids(depois.atencao).includes(criada.id));
  assert.ok(ids(depois.proximosPrazos).includes(criada.id));

  const web = depois.porProjeto.find((p) => p.id === 'demandtrack-web');
  const webAntes = antes.porProjeto.find((p) => p.id === 'demandtrack-web');
  assert.equal(web.emAberto, webAntes.emAberto + 1);
});

test('rotas de cada seção devolvem o mesmo bloco do dashboard completo', async () => {
  const completo = await (await fetch(endereco + '/api/dashboard')).json();
  const secoes = {
    resumo: 'resumo',
    status: 'porStatus',
    tipos: 'porTipo',
    responsaveis: 'porResponsavel',
    projetos: 'porProjeto',
    prazos: 'proximosPrazos',
    atencao: 'atencao',
  };

  for (const [rota, campo] of Object.entries(secoes)) {
    const resposta = await fetch(endereco + '/api/dashboard/' + rota);
    assert.equal(resposta.status, 200, rota);
    assert.deepEqual(await resposta.json(), { hoje: completo.hoje, [campo]: completo[campo] }, rota);
  }

  const inexistente = await fetch(endereco + '/api/dashboard/inexistente');
  assert.equal(inexistente.status, 404);
});
