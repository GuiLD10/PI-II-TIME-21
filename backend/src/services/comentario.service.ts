// Autor: Guilherme Lange Dallora — comentários vinculados à demanda e a um usuário existente.
// Os comentários agora são lidos e gravados no MySQL.
import { inserir, listarPorDemanda } from '../repositories/comentario.repository';
import { listarUsuarios } from '../repositories/usuario.repository';
import { Comentario, Usuario } from '../types/dados';
import { obterDemanda } from './demanda.service';
import { ErroHttp } from '../utils/erro-http';

// Junta ao comentário os dados públicos de quem escreveu (a tela mostra o nome).
function apresentar(comentario: Comentario, usuarios: Usuario[]) {
  return { ...comentario, usuario: usuarios.find((usuario) => usuario.id === comentario.usuarioId)! };
}

export async function listarComentarios(demandaId: string) {
  await obterDemanda(demandaId); // devolve 404 se a demanda não existir
  const usuarios = await listarUsuarios();
  const dados = (await listarPorDemanda(demandaId)).map((comentario) => apresentar(comentario, usuarios));
  return { dados, total: dados.length };
}

export async function criarComentario(demandaId: string, corpo: unknown) {
  await obterDemanda(demandaId);
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
    throw new ErroHttp(400, 'Envie um objeto JSON com texto e usuarioId.');
  }
  const { texto, usuarioId } = corpo as Record<string, unknown>;
  if (typeof texto !== 'string' || !texto.trim()) {
    throw new ErroHttp(400, 'O comentário não pode estar vazio.');
  }
  const usuarios = await listarUsuarios();
  if (typeof usuarioId !== 'string' || !usuarios.some((usuario) => usuario.id === usuarioId)) {
    throw new ErroHttp(400, 'Informe um usuarioId válido.');
  }
  // O cliente não pode definir o ID nem a data/hora: o banco preenche os dois.
  const comentario = await inserir(demandaId, usuarioId, texto.trim());
  return apresentar(comentario, usuarios);
}
