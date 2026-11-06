/**
 * Autor: Bruno Arias Alves Cruz
 * Testes das rotas reais por HTTP, sem precisar instalar uma biblioteca de testes.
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

// Reutiliza a mesma requisição nos diferentes cenários de login.
async function enviarLogin(corpo, rota = '/login') {
  const resposta = await fetch(endereco + rota, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
  return { status: resposta.status, corpo: await resposta.json() };
}

// Uma resposta pública deve ter somente estes campos, nunca a senha.
function conferirUsuario(usuario) {
  assert.deepEqual(Object.keys(usuario).sort(), ['id', 'nome', 'email', 'perfil', 'projetoIds', 'liderDe'].sort());
}

test('GET /usuarios lista a equipe e a conta de demonstração sem senhas', async () => {
  const resposta = await fetch(endereco + '/usuarios');
  const corpo = await resposta.json();
  assert.equal(resposta.status, 200);
  assert.equal(corpo.total, 4);
  assert.equal(corpo.dados.length, corpo.total);
  assert.deepEqual(corpo.dados.map((usuario) => usuario.nome), ['Guilherme', 'Mateus', 'Marcelo', 'Usuário de Teste']);
  corpo.dados.forEach(conferirUsuario);
  const perfis = [...new Set(corpo.dados.map((usuario) => usuario.perfil))];
  assert.deepEqual(perfis.sort(), ['Administrador', 'Líder de Projeto', 'Membro da Equipe'].sort());
});

test('POST /login aceita as contas de teste e devolve o perfil de cada uma', async () => {
  const contas = [
    ['guilherme@demandtrack.com', 'Administrador'],
    ['mateus@demandtrack.com', 'Líder de Projeto'],
    ['marcelo@demandtrack.com', 'Membro da Equipe'],
    ['teste@gmail.com', 'Membro da Equipe'],
  ];
  for (const [email, perfil] of contas) {
    const resposta = await enviarLogin({ email, senha: '123456' });
    assert.equal(resposta.status, 200);
    assert.equal(resposta.corpo.dados.email, email);
    assert.equal(resposta.corpo.dados.perfil, perfil);
    conferirUsuario(resposta.corpo.dados);
  }
});

test('POST /login aceita e-mail com maiúsculas e espaços nas pontas', async () => {
  const resposta = await enviarLogin({ email: '  MATEUS@DEMANDTRACK.COM  ', senha: '123456' });
  assert.equal(resposta.status, 200);
  assert.equal(resposta.corpo.dados.email, 'mateus@demandtrack.com');
});

test('POST /login retorna 400 para campos ausentes, vazios ou tipos incorretos', async () => {
  const corposInvalidos = [
    {}, null, [],
    { email: 'mateus@demandtrack.com' },
    { senha: '123456' },
    { email: ' ', senha: '123456' },
    { email: 'mateus@demandtrack.com', senha: ' ' },
    { email: 123, senha: '123456' },
    { email: 'mateus@demandtrack.com', senha: 123456 },
  ];
  for (const corpo of corposInvalidos) {
    const resposta = await enviarLogin(corpo);
    assert.equal(resposta.status, 400);
    assert.equal(typeof resposta.corpo.erro, 'string');
  }
});

test('POST /login retorna 400 para formato de e-mail inválido', async () => {
  const resposta = await enviarLogin({ email: 'email-invalido', senha: '123456' });
  assert.equal(resposta.status, 400);
});

test('POST /login retorna o mesmo erro 401 para conta inexistente ou senha incorreta', async () => {
  const inexistente = await enviarLogin({ email: 'naoexiste@demandtrack.com', senha: '123456' });
  const senhaErrada = await enviarLogin({ email: 'mateus@demandtrack.com', senha: 'errada' });
  assert.equal(inexistente.status, 401);
  assert.equal(senhaErrada.status, 401);
  assert.deepEqual(senhaErrada.corpo, inexistente.corpo);
  assert.deepEqual(senhaErrada.corpo, { erro: 'E-mail ou senha inválidos.' });
});

test('POST /login não remove espaços da senha para aceitar credenciais diferentes', async () => {
  const resposta = await enviarLogin({ email: 'mateus@demandtrack.com', senha: ' 123456 ' });
  assert.equal(resposta.status, 401);
});

test('As versões /api/usuarios e /api/login também funcionam', async () => {
  const usuarios = await fetch(endereco + '/api/usuarios');
  assert.equal(usuarios.status, 200);
  const login = await enviarLogin({ email: 'marcelo@demandtrack.com', senha: '123456' }, '/api/login');
  assert.equal(login.status, 200);
  conferirUsuario(login.corpo.dados);
});

test('POST /login devolve JSON com erro 400 quando o JSON enviado está quebrado', async () => {
  const resposta = await fetch(endereco + '/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"email":',
  });
  assert.equal(resposta.status, 400);
  assert.deepEqual(await resposta.json(), { erro: 'JSON inválido.' });
});

test('Os comentários continuam retornando o autor sem senha', async () => {
  const resposta = await fetch(endereco + '/demandas/DEM-0231/comentarios');
  const corpo = await resposta.json();
  assert.equal(resposta.status, 200);
  assert.ok(corpo.dados.length > 0);
  corpo.dados.forEach((comentario) => conferirUsuario(comentario.usuario));
});
