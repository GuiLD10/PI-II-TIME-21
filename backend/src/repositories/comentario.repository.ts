/**
 * Autor: Bruno Arias Alves Cruz
 * Consultas SQL da tabela comentarios.
 */
import { consultar } from '../database/conexao';
import { Comentario } from '../types/dados';

// Data e hora no formato 2026-08-25T14:30:00, que o JavaScript das telas entende.
const SELECT_COMENTARIOS = `
  SELECT id, demanda_id AS demandaId, usuario_id AS usuarioId, texto,
         DATE_FORMAT(criado_em, '%Y-%m-%dT%H:%i:%s') AS criadoEm
  FROM comentarios`;

// Comentários de uma demanda, do mais antigo para o mais novo.
export async function listarPorDemanda(demandaId: string): Promise<Comentario[]> {
  return consultar<Comentario[]>(SELECT_COMENTARIOS + ' WHERE demanda_id = ? ORDER BY criado_em, id', [demandaId]);
}

// Grava o comentário. O id (AUTO_INCREMENT) e a data/hora são preenchidos pelo banco.
export async function inserir(demandaId: string, usuarioId: string, texto: string): Promise<Comentario> {
  const resultado = await consultar<{ insertId: number }>(
    'INSERT INTO comentarios (demanda_id, usuario_id, texto) VALUES (?, ?, ?)',
    [demandaId, usuarioId, texto],
  );
  // insertId é o id que o banco acabou de gerar; lemos o comentário de volta com ele.
  const linhas = await consultar<Comentario[]>(SELECT_COMENTARIOS + ' WHERE id = ?', [resultado.insertId]);
  return linhas[0];
}
