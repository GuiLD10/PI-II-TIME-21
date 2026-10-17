// Autor: Guilherme Lange Dallora — respostas HTTP para demandas e comentários.
import { Request, Response } from 'express';
import { listarDemandas, obterDemanda } from '../services/demanda.service';
import { criarComentario, listarComentarios } from '../services/comentario.service';

export function listar(req: Request, res: Response): void {
  res.status(200).json(listarDemandas(req.query));
}

export function detalhar(req: Request<{ id: string }>, res: Response): void {
  res.status(200).json({ dados: obterDemanda(req.params.id) });
}

export function comentariosDaDemanda(req: Request<{ id: string }>, res: Response): void {
  res.status(200).json(listarComentarios(req.params.id));
}

export function comentar(req: Request<{ id: string }>, res: Response): void {
  const comentario = criarComentario(req.params.id, req.body);
  res.status(201).json({ dados: comentario });
}
