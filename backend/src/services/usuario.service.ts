/**
 * Autor: Bruno Arias Alves Cruz
 * Regras do login, da listagem de usuários e da administração de usuários
 * (cadastrar e trocar perfil — só o Administrador). Os dados vêm do MySQL (usuario.repository).
 */
import {
  alterarPerfil, buscarPorEmailESenha, buscarPorId, inserirUsuario, listarUsuarios as listarDoBanco,
} from '../repositories/usuario.repository';
import { Perfil, PERFIS, Usuario } from '../types/dados';
import { ErroHttp } from '../utils/erro-http';
import { ehAdministrador } from '../utils/permissoes';

const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// GET /usuarios — o Administrador vê todos os usuários (item 2.1.1).
// Líder e Membro veem só as pessoas que estão em algum projeto em comum com eles,
// que são as que podem ser escolhidas como responsável nas demandas desses projetos.
export async function listarUsuarios(logado: Usuario): Promise<Usuario[]> {
  // O repository já devolve só os campos públicos: a senha nunca sai do banco.
  const usuarios = await listarDoBanco();
  if (ehAdministrador(logado)) return usuarios;
  return usuarios.filter((usuario) =>
    usuario.projetoIds.some((projetoId) => logado.projetoIds.includes(projetoId)));
}

export async function autenticarUsuario(corpo: unknown): Promise<Usuario> {
  // Requisições podem vir de qualquer cliente, então o servidor também precisa validar.
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
    throw new ErroHttp(400, 'Envie um objeto JSON com e-mail e senha.');
  }

  // unknown exige conferir o tipo dos dados antes de trabalhar com eles.
  const { email, senha } = corpo as Record<string, unknown>;
  if (typeof email !== 'string' || email.trim() === '') {
    throw new ErroHttp(400, 'Informe o e-mail.');
  }
  if (typeof senha !== 'string' || senha.trim() === '') {
    throw new ErroHttp(400, 'Informe a senha.');
  }

  if (!formatoEmail.test(email.trim())) {
    throw new ErroHttp(400, 'Informe um e-mail válido.');
  }

  // Remove espaços das pontas do e-mail e ignora maiúsculas. A senha não é alterada.
  // O banco confere e-mail e senha na mesma consulta (veja usuario.repository.ts).
  const usuario = await buscarPorEmailESenha(email.trim().toLowerCase(), senha);

  // A mesma mensagem para e-mail inexistente e senha errada: assim ninguém descobre
  // quais e-mails estão cadastrados.
  if (!usuario) {
    throw new ErroHttp(401, 'E-mail ou senha inválidos.');
  }
  return usuario;
}

// Confere se o texto enviado é um dos três perfis do sistema.
function validarPerfil(perfil: unknown): Perfil {
  if (typeof perfil !== 'string' || !PERFIS.includes(perfil as Perfil)) {
    throw new ErroHttp(400, 'Perfil inválido. Use Administrador, Líder de Projeto ou Membro da Equipe.');
  }
  return perfil as Perfil;
}

// POST /usuarios — o Administrador cadastra uma pessoa nova com nome, e-mail, senha e perfil.
export async function cadastrarUsuario(corpo: unknown, logado: Usuario): Promise<Usuario> {
  if (!ehAdministrador(logado)) throw new ErroHttp(403, 'Só o Administrador pode cadastrar usuários.');
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
    throw new ErroHttp(400, 'Envie um objeto JSON com nome, e-mail, senha e perfil.');
  }
  const { nome, email, senha, perfil } = corpo as Record<string, unknown>;

  if (typeof nome !== 'string' || nome.trim().length < 2) throw new ErroHttp(400, 'Informe o nome.');
  if (nome.trim().length > 100) throw new ErroHttp(400, 'O nome pode ter no máximo 100 caracteres.');
  if (typeof email !== 'string' || !formatoEmail.test(email.trim())) {
    throw new ErroHttp(400, 'Informe um e-mail válido.');
  }
  if (typeof senha !== 'string' || senha.length < 6) {
    throw new ErroHttp(400, 'A senha precisa ter pelo menos 6 caracteres.');
  }
  const perfilValido = validarPerfil(perfil);

  // O e-mail é o login, então não pode repetir.
  const emailNormalizado = email.trim().toLowerCase();
  const usuarios = await listarDoBanco();
  if (usuarios.some((usuario) => usuario.email === emailNormalizado)) {
    throw new ErroHttp(409, 'Já existe um usuário com esse e-mail.');
  }
  return inserirUsuario(nome.trim(), emailNormalizado, senha, perfilValido);
}

// PATCH /usuarios/:id/perfil — o Administrador muda o perfil de alguém.
export async function mudarPerfil(id: string, corpo: unknown, logado: Usuario): Promise<Usuario> {
  if (!ehAdministrador(logado)) throw new ErroHttp(403, 'Só o Administrador pode mudar perfis.');
  const usuario = await buscarPorId(id);
  if (!usuario) throw new ErroHttp(404, 'Usuário não encontrado.');

  const perfil = validarPerfil((corpo as Record<string, unknown> | null)?.perfil);

  // Evita que o Administrador tire o próprio acesso sem querer.
  if (usuario.id === logado.id) {
    throw new ErroHttp(400, 'Você não pode mudar o seu próprio perfil.');
  }
  // Todo projeto precisa de um líder: quem lidera projetos só deixa de ser líder
  // depois que o Administrador escolhe outro líder para esses projetos.
  if (perfil !== 'Líder de Projeto' && usuario.liderDe.length > 0) {
    throw new ErroHttp(400, usuario.nome + ' lidera ' + usuario.liderDe.join(', ') +
      '. Troque o líder desses projetos antes de mudar o perfil.');
  }

  await alterarPerfil(id, perfil);
  return (await buscarPorId(id)) as Usuario;
}
