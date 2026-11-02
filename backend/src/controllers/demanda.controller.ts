// Autor: Guilherme Lange Dallora — respostas HTTP para demandas e comentários.
// Funções async: esperam (await) a resposta do banco.
import { Request, Response } from 'express';
import { listarDemandas, obterDemanda } from '../services/demanda.service';
import { criarComentario, listarComentarios } from '../services/comentario.service';

export async function listar(req: Request, res: Response): Promise<void> {
  res.status(200).json(await listarDemandas(req.query));
}

export async function detalhar(req: Request<{ id: string }>, res: Response): Promise<void> {
  res.status(200).json({ dados: await obterDemanda(req.params.id) });
}

export async function comentariosDaDemanda(req: Request<{ id: string }>, res: Response): Promise<void> {
  res.status(200).json(await listarComentarios(req.params.id));
}

export async function comentar(req: Request<{ id: string }>, res: Response): Promise<void> {
  const comentario = await criarComentario(req.params.id, req.body);
  res.status(201).json({ dados: comentario });
}
