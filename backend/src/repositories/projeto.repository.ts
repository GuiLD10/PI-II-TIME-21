/**
 * Autor: Bruno Arias Alves Cruz
 * Consulta SQL da tabela projetos.
 */
import { consultar } from '../database/conexao';
import { Projeto } from '../types/dados';

export async function listarProjetos(): Promise<Projeto[]> {
  // lider_id AS liderId: renomeia a coluna para o nome usado pela API.
  return consultar<Projeto[]>('SELECT id, nome, descricao, lider_id AS liderId FROM projetos ORDER BY nome');
}
