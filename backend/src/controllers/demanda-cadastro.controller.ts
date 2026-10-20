/**
 * Autor: Mateus Giroto Mergulhão
 * O controller recebe a requisição do cadastro e devolve a resposta HTTP em JSON.
 */
import { Request, Response } from 'express';
import { criarDemanda } from '../services/demanda-cadastro.service';

// POST /demandas — se houver erro, ErroHttp (400) é tratado pelo middleware já existente em app.ts.
export function cadastrar(req: Request, res: Response): void {
  const demanda = criarDemanda(req.body);
  res.status(201).json({ dados: demanda });
}
