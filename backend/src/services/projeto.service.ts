/**
 * Autor: Mateus Giroto Mergulhão
 * Consulta dos projetos pré-cadastrados.
 */
// Os projetos agora vêm do MySQL (projeto.repository).
import { listarProjetos as listarDoBanco } from '../repositories/projeto.repository';
import { Projeto } from '../types/dados';

export async function listarProjetos(): Promise<Projeto[]> {
  return listarDoBanco();
}
