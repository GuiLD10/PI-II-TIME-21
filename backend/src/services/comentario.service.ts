// Autor: Guilherme Lange Dallora — comentários vinculados à demanda e a um usuário existente.
import { randomUUID } from 'node:crypto';
import { comentarios, usuarios } from '../data/dados-teste';
import { Comentario } from '../types/dados';
import { obterDemanda } from './demanda.service';
import { ErroHttp } from '../utils/erro-http';

function apresentar(comentario: Comentario) {
  return { ...comentario, usuario: usuarios.find((usuario) => usuario.id === comentario.usuarioId)! };
}

export function listarComentarios(demandaId: string) {
  obterDemanda(demandaId);
  const dados = comentarios.filter((comentario) => comentario.demandaId === demandaId)
    .sort((a, b) => a.criadoEm.localeCompare(b.criadoEm)).map(apresentar);
  return { dados, total: dados.length };
}

export function criarComentario(demandaId: string, corpo: unknown) {
  obterDemanda(demandaId);
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
    throw new ErroHttp(400, 'Envie um objeto JSON com texto e usuarioId.');
  }
  const { texto, usuarioId } = corpo as Record<string, unknown>;
  if (typeof texto !== 'string' || !texto.trim()) {
    throw new ErroHttp(400, 'O comentário não pode estar vazio.');
  }
  if (typeof usuarioId !== 'string' || !usuarios.some((usuario) => usuario.id === usuarioId)) {
    throw new ErroHttp(400, 'Informe um usuarioId válido.');
  }
  // O cliente não pode definir o ID, a demanda nem a data/hora do comentário.
  const comentario: Comentario = {
    id: randomUUID(), demandaId, usuarioId, texto: texto.trim(), criadoEm: new Date().toISOString(),
  };
  comentarios.push(comentario);
  return apresentar(comentario);
}
