/**
 * Autor: Mateus Giroto Mergulhão
 * O controller devolve a lista de projetos em JSON.
 * Bruno Arias Alves Cruz — rotas de criar, editar e montar a equipe do projeto.
 */
import { Request, Response } from 'express';
import { criarProjeto, definirEquipe, editarProjeto, listarProjetos } from '../services/projeto.service';

// GET /projetos
// Async: espera a consulta ao banco terminar.
export async function listar(_req: Request, res: Response): Promise<void> {
  const projetos = await listarProjetos(res.locals.usuario);
  res.status(200).json({ dados: projetos, total: projetos.length });
}

// POST /projetos — 201 com o projeto criado.
export async function criar(req: Request, res: Response): Promise<void> {
  const projeto = await criarProjeto(req.body, res.locals.usuario);
  res.status(201).json({ dados: projeto });
}

// PUT /projetos/:id — nome, descrição e líder.
export async function editar(req: Request, res: Response): Promise<void> {
  const projeto = await editarProjeto(String(req.params.id), req.body, res.locals.usuario);
  res.status(200).json({ dados: projeto });
}

// PUT /projetos/:id/equipe — lista completa de quem fica na equipe.
export async function equipe(req: Request, res: Response): Promise<void> {
  const projeto = await definirEquipe(String(req.params.id), req.body, res.locals.usuario);
  res.status(200).json({ dados: projeto });
}
