/**
 * Autor: Mateus Giroto Mergulhão
 * O controller recebe a requisição do cadastro e da edição e devolve a resposta HTTP em JSON.
 */
import { Request, Response } from 'express';
import { criarDemanda, editarDemanda } from '../services/demanda-cadastro.service';

// POST /demandas — se houver erro, ErroHttp é tratado pelo middleware já existente em app.ts.
export async function cadastrar(req: Request, res: Response): Promise<void> {
  const demanda = await criarDemanda(req.body, res.locals.usuario);
  res.status(201).json({ dados: demanda });
}

// PUT /demandas/:id — edição da demanda.
export async function editar(req: Request<{ id: string }>, res: Response): Promise<void> {
  const demanda = await editarDemanda(req.params.id, req.body, res.locals.usuario);
  res.status(200).json({ dados: demanda });
}
