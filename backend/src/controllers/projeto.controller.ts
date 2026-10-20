/**
 * Autor: Mateus Giroto Mergulhão
 * O controller devolve a lista de projetos em JSON.
 */
import { Request, Response } from 'express';
import { listarProjetos } from '../services/projeto.service';

// GET /projetos
export function listar(_req: Request, res: Response): void {
  const projetos = listarProjetos();
  res.status(200).json({ dados: projetos, total: projetos.length });
}
