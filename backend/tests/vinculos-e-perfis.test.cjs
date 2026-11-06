/**
 * Autor: Bruno Arias Alves Cruz
 * Testes das permissões dos três perfis na administração:
 * - Administrador cria projetos, escolhe o líder, monta a equipe, cadastra usuários e muda perfis;
 * - Líder gerencia demandas dos projetos aos quais está vinculado, mas não mexe na estrutura;
 * - Membro não administra nada.
 *
 * Este arquivo roda por último (ordem alfabética) porque cria usuários e projetos.
 * Usuários do banco: USR-001 Administrador | USR-002 Líder | USR-004 e USR-005 Membros.
 */
const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('../dist/app').default;

let servidor;
let endereco;
// Sufixo diferente a cada execução, para os nomes e e-mails não repetirem.
const sufixo = Date.now();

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
  const resposta = await fetch(endereco + caminho, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', 'X-Usuario-Id': usuarioId },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  return { status: resposta.status, corpo: await resposta.json() };
}

test('Só o Administrador cria projetos', async () => {
  const projeto = { nome: 'Projeto Lider ' + sufixo, descricao: 'Criado pelo teste.', liderId: 'USR-002' };
  assert.equal((await chamar('USR-002', 'POST', '/projetos', projeto)).status, 403);
  assert.equal((await chamar('USR-004', 'POST', '/projetos', projeto)).status, 403);

  const resposta = await chamar('USR-001', 'POST', '/projetos', projeto);
  assert.equal(resposta.status, 201);
  assert.equal(resposta.corpo.dados.liderId, 'USR-002');
  // O líder entra na equipe sozinho.
  assert.deepEqual(resposta.corpo.dados.equipeIds, ['USR-002']);
});

test('O líder do projeto precisa ter o perfil Líder de Projeto', async () => {
  const resposta = await chamar('USR-001', 'POST', '/projetos', {
    nome: 'Projeto Errado ' + sufixo, descricao: 'Líder é um membro.', liderId: 'USR-004',
  });
  assert.equal(resposta.status, 400);
});

test('Só o Administrador monta a equipe do projeto', async () => {
  // Projeto novo liderado pelo Mateus (USR-002).
  const criado = await chamar('USR-001', 'POST', '/projetos', {
    nome: 'Projeto Equipe ' + sufixo, descricao: 'Teste de equipe.', liderId: 'USR-002',
  });
  const id = criado.corpo.dados.id;

  // Líder e Membro não mexem na equipe (informação estrutural do projeto).
  assert.equal((await chamar('USR-002', 'PUT', '/projetos/' + id + '/equipe', { usuarioIds: ['USR-002', 'USR-005'] })).status, 403);
  assert.equal((await chamar('USR-005', 'PUT', '/projetos/' + id + '/equipe', { usuarioIds: ['USR-002', 'USR-005'] })).status, 403);

  // O Administrador coloca o Membro USR-005 na equipe.
  const comMembro = await chamar('USR-001', 'PUT', '/projetos/' + id + '/equipe', { usuarioIds: ['USR-002', 'USR-005'] });
  assert.equal(comMembro.status, 200);
  assert.deepEqual(comMembro.corpo.dados.equipeIds, ['USR-002', 'USR-005']);

  // O líder não pode sair da equipe do próprio projeto.
  assert.equal((await chamar('USR-001', 'PUT', '/projetos/' + id + '/equipe', { usuarioIds: ['USR-005'] })).status, 400);

  // Tirar o membro da equipe (o vínculo fica inativo, não é apagado).
  const semMembro = await chamar('USR-001', 'PUT', '/projetos/' + id + '/equipe', { usuarioIds: ['USR-002'] });
  assert.deepEqual(semMembro.corpo.dados.equipeIds, ['USR-002']);
});

test('Líder gerencia demandas dos projetos aos quais está vinculado, e só deles', async () => {
  // Cria um segundo líder e um projeto liderado por ele.
  const lider = await chamar('USR-001', 'POST', '/usuarios', {
    nome: 'Outro Líder', email: 'lider' + sufixo + '@demandtrack.com', senha: '123456', perfil: 'Líder de Projeto',
  });
  assert.equal(lider.status, 201);
  const projeto = await chamar('USR-001', 'POST', '/projetos', {
    nome: 'Projeto Outro Lider ' + sufixo, descricao: 'Do outro líder.', liderId: lider.corpo.dados.id,
  });
  const id = projeto.corpo.dados.id;
  const demanda = {
    titulo: 'Demanda do teste de vínculo', descricao: 'Criada pelos testes automáticos.',
    tipo: 'Tarefa', prioridade: 'Baixa', projeto: id,
  };

  // Mateus ainda não está vinculado: não vê o projeto nem cadastra demanda nele.
  assert.equal((await chamar('USR-002', 'POST', '/demandas', demanda)).status, 403);

  // Depois que o Administrador vincula o Mateus, ele passa a cadastrar (item 2.1.2).
  await chamar('USR-001', 'PUT', '/projetos/' + id + '/equipe', { usuarioIds: [lider.corpo.dados.id, 'USR-002'] });
  assert.equal((await chamar('USR-002', 'POST', '/demandas', demanda)).status, 201);
});

test('Só o Administrador cadastra usuários, sem senha na resposta e sem e-mail repetido', async () => {
  const novo = { nome: 'Pessoa Nova', email: 'nova' + sufixo + '@demandtrack.com', senha: '123456', perfil: 'Membro da Equipe' };
  assert.equal((await chamar('USR-002', 'POST', '/usuarios', novo)).status, 403);

  const resposta = await chamar('USR-001', 'POST', '/usuarios', novo);
  assert.equal(resposta.status, 201);
  assert.equal(resposta.corpo.dados.perfil, 'Membro da Equipe');
  assert.equal(resposta.corpo.dados.senha_hash, undefined);

  // O usuário novo já consegue fazer login.
  const login = await fetch(endereco + '/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: novo.email, senha: '123456' }),
  });
  assert.equal(login.status, 200);

  assert.equal((await chamar('USR-001', 'POST', '/usuarios', novo)).status, 409);
});

test('Só o Administrador muda perfis, e quem lidera projeto continua líder', async () => {
  const novo = await chamar('USR-001', 'POST', '/usuarios', {
    nome: 'Vai Virar Líder', email: 'promo' + sufixo + '@demandtrack.com', senha: '123456', perfil: 'Membro da Equipe',
  });
  const id = novo.corpo.dados.id;

  assert.equal((await chamar('USR-002', 'PATCH', '/usuarios/' + id + '/perfil', { perfil: 'Líder de Projeto' })).status, 403);

  const promovido = await chamar('USR-001', 'PATCH', '/usuarios/' + id + '/perfil', { perfil: 'Líder de Projeto' });
  assert.equal(promovido.status, 200);
  assert.equal(promovido.corpo.dados.perfil, 'Líder de Projeto');

  // Perfil inexistente e mudar o próprio perfil são recusados.
  assert.equal((await chamar('USR-001', 'PATCH', '/usuarios/' + id + '/perfil', { perfil: 'Chefe' })).status, 400);
  assert.equal((await chamar('USR-001', 'PATCH', '/usuarios/USR-001/perfil', { perfil: 'Membro da Equipe' })).status, 400);

  // Mateus lidera projetos: não pode virar Membro antes de trocar o líder deles.
  assert.equal((await chamar('USR-001', 'PATCH', '/usuarios/USR-002/perfil', { perfil: 'Membro da Equipe' })).status, 400);
});

test('Só o Administrador vê todos os usuários; os outros veem só os colegas de projeto', async () => {
  const todos = await chamar('USR-001', 'GET', '/usuarios');
  // O USR-005 só participa do projeto Web: não vê quem está fora dele.
  const doMembro = await chamar('USR-005', 'GET', '/usuarios');
  assert.equal(doMembro.status, 200);
  assert.ok(doMembro.corpo.total < todos.corpo.total);
  assert.ok(doMembro.corpo.dados.every((usuario) => usuario.projetoIds.includes('demandtrack-web')));
});
