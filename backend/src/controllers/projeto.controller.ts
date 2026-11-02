/**
 * Autor: Mateus Giroto Mergulhão
 * O controller devolve a lista de projetos em JSON.
 */
import { Request, Response } from 'express';
import { listarProjetos } from '../services/projeto.service';

// GET /projetos
// Async: espera a consulta ao banco terminar.
export async function listar(_req: Request, res: Response): Promise<void> {
  const projetos = await listarProjetos(res.locals.usuario);
  res.status(200).json({ dados: projetos, total: projetos.length });
}
