import { Request, Response } from 'express';
import { montarDashboard } from '../services/dashboard.service';

// GET /api/dashboard — dados consolidados da tela de dashboard
export function obterDashboard(_req: Request, res: Response): void {
  try {
    res.status(200).json(montarDashboard());
  } catch (erro) {
    console.error('Erro ao montar o dashboard:', erro);
    res.status(500).json({ erro: 'Não foi possível carregar os dados do dashboard.' });
  }
}
