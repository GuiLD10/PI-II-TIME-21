/**
 * Autor: Bruno Arias Alves Cruz
 * Regras do login e da listagem de usuários. Os dados vêm do MySQL (usuario.repository).
 */
import { buscarPorEmailESenha, listarUsuarios as listarDoBanco } from '../repositories/usuario.repository';
import { Usuario } from '../types/dados';
import { ErroHttp } from '../utils/erro-http';

export async function listarUsuarios(): Promise<Usuario[]> {
  // O repository já devolve só os campos públicos: a senha nunca sai do banco.
  return listarDoBanco();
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

  const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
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
