/**
 * Autor: Bruno Arias Alves Cruz
 * Regras do login e da listagem de usuários, usando os dados de teste em memória.
 */
import { credenciaisTeste, usuarios } from '../data/dados-teste';
import { Usuario } from '../types/dados';
import { ErroHttp } from '../utils/erro-http';

// Escolhe explicitamente os campos públicos. A senha nunca faz parte da resposta.
function dadosPublicos(usuario: Usuario): Usuario {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    perfil: usuario.perfil,
    projetoIds: usuario.projetoIds,
  };
}

export function listarUsuarios(): Usuario[] {
  // map percorre a lista e prepara os dados públicos de cada usuário.
  return usuarios.map(dadosPublicos);
}

export function autenticarUsuario(corpo: unknown): Usuario {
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
  const emailInformado = email.trim().toLowerCase();
  const usuario = usuarios.find((item) => item.email === emailInformado);
  if (!usuario) {
    throw new ErroHttp(401, 'E-mail ou senha inválidos.');
  }

  // O id liga o usuário público à sua senha fictícia, guardada em outra lista.
  const credencial = credenciaisTeste.find((item) => item.usuarioId === usuario.id);
  if (!credencial || credencial.senha !== senha) {
    throw new ErroHttp(401, 'E-mail ou senha inválidos.');
  }

  // A etapa atual só confere as credenciais e retorna o usuário e seu perfil.
  return dadosPublicos(usuario);
}
