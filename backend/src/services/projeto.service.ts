/**
 * Autor: Mateus Giroto Mergulhão
 * Consulta dos projetos pré-cadastrados nos dados de teste em memória.
 */
import { projetos } from '../data/dados-teste';
import { Projeto } from '../types/dados';

export function listarProjetos(): Projeto[] {
  // Devolve cópias, para quem chamar não alterar a lista original por engano.
  return projetos.map((projeto) => ({ ...projeto }));
}
