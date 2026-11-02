// Autor: Guilherme Lange Dallora — respostas HTTP para demandas e comentários.
// Funções async: esperam (await) a resposta do banco.
// res.locals.usuario é o usuário logado, preenchido pelo middleware de autenticação.
import { Request, Response } from 'express';
import { listarDemandas, obterDemanda } from '../services/demanda.service';
import { criarComentario, listarComentarios } from '../services/comentario.service';
import { permissoesDaDemanda } from '../services/demanda-status.service';

export async function listar(req: Request, res: Response): Promise<void> {
  res.status(200).json(await listarDemandas(req.query, res.locals.usuario));
}

// Junto com a demanda vão as ações que o usuário logado pode fazer nela.
export async function detalhar(req: Request<{ id: string }>, res: Response): Promise<void> {
  const demanda = await obterDemanda(req.params.id, res.locals.usuario);
  res.status(200).json({ dados: demanda, permissoes: permissoesDaDemanda(res.locals.usuario, demanda) });
}

export async function comentariosDaDemanda(req: Request<{ id: string }>, res: Response): Promise<void> {
  res.status(200).json(await listarComentarios(req.params.id, res.locals.usuario));
}

export async function comentar(req: Request<{ id: string }>, res: Response): Promise<void> {
  const comentario = await criarComentario(req.params.id, req.body, res.locals.usuario);
  res.status(201).json({ dados: comentario });
}
