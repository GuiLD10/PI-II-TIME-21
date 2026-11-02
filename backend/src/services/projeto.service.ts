/**
 * Autor: Mateus Giroto Mergulhão
 * Consulta dos projetos pré-cadastrados.
 */
// Os projetos vêm do MySQL (projeto.repository).
import { listarProjetos as listarDoBanco } from '../repositories/projeto.repository';
import { Projeto, Usuario } from '../types/dados';
import { podeVerProjeto } from '../utils/permissoes';

// Administrador vê todos; Líder e Membro só os projetos aos quais estão vinculados.
export async function listarProjetos(usuario: Usuario): Promise<Projeto[]> {
  const projetos = await listarDoBanco();
  return projetos.filter((projeto) => podeVerProjeto(usuario, projeto.id));
}
