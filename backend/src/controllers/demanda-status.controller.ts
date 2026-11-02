/**
 * Autor: Bruno Arias Alves Cruz
 * Respostas HTTP da mudança de status e do histórico de alterações.
 */
import { Request, Response } from 'express';
import { alterarStatus, historicoDaDemanda } from '../services/demanda-status.service';

// PATCH /demandas/:id/status — corpo: { "status": "revisao" }
export async function mudarStatus(req: Request<{ id: string }>, res: Response): Promise<void> {
  const demanda = await alterarStatus(req.params.id, req.body, res.locals.usuario);
  res.status(200).json({ dados: demanda });
}

// GET /demandas/:id/historico
export async function historico(req: Request<{ id: string }>, res: Response): Promise<void> {
  res.status(200).json(await historicoDaDemanda(req.params.id, res.locals.usuario));
}
