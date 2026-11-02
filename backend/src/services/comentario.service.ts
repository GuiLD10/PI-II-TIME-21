// Autor: Guilherme Lange Dallora — comentários vinculados à demanda e a um usuário existente.
// Os comentários são lidos e gravados no MySQL.
import { inserir, listarPorDemanda } from '../repositories/comentario.repository';
import { listarUsuarios } from '../repositories/usuario.repository';
import { Comentario, Usuario } from '../types/dados';
import { obterDemanda } from './demanda.service';
import { ErroHttp } from '../utils/erro-http';

// Junta ao comentário os dados públicos de quem escreveu (a tela mostra o nome).
function apresentar(comentario: Comentario, usuarios: Usuario[]) {
  return { ...comentario, usuario: usuarios.find((usuario) => usuario.id === comentario.usuarioId)! };
}

export async function listarComentarios(demandaId: string, usuario: Usuario) {
  await obterDemanda(demandaId, usuario); // 404 se a demanda não existir, 403 se não tiver acesso
  const usuarios = await listarUsuarios();
  const dados = (await listarPorDemanda(demandaId)).map((comentario) => apresentar(comentario, usuarios));
  return { dados, total: dados.length };
}

// O autor do comentário é sempre o usuário logado (todos os perfis podem comentar).
export async function criarComentario(demandaId: string, corpo: unknown, usuario: Usuario) {
  await obterDemanda(demandaId, usuario);
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
    throw new ErroHttp(400, 'Envie um objeto JSON com o texto do comentário.');
  }
  const { texto } = corpo as Record<string, unknown>;
  if (typeof texto !== 'string' || !texto.trim()) {
    throw new ErroHttp(400, 'O comentário não pode estar vazio.');
  }
  // O cliente não pode definir o ID nem a data/hora: o banco preenche os dois.
  const comentario = await inserir(demandaId, usuario.id, texto.trim());
  return apresentar(comentario, await listarUsuarios());
}
