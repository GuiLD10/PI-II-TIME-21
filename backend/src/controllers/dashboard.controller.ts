import { Request, Response } from 'express';
import { montarDashboard } from '../services/dashboard.service';
import { Dashboard } from '../types/dashboard';

// GET /api/dashboard — dados consolidados da tela de dashboard
export function obterDashboard(_req: Request, res: Response): void {
  try {
    res.status(200).json(montarDashboard());
  } catch (erro) {
    console.error('Erro ao montar o dashboard:', erro);
    res.status(500).json({ erro: 'Não foi possível carregar os dados do dashboard.' });
  }
}

// Cria o handler de uma seção do dashboard (ex.: GET /api/dashboard/resumo).
// A resposta traz `hoje` junto, para quem consome saber a data usada nos prazos.
export function obterSecao(secao: Exclude<keyof Dashboard, 'hoje'>) {
  return (_req: Request, res: Response): void => {
    try {
      const dashboard = montarDashboard();
      res.status(200).json({ hoje: dashboard.hoje, [secao]: dashboard[secao] });
    } catch (erro) {
      console.error(`Erro ao montar a seção "${secao}" do dashboard:`, erro);
      res.status(500).json({ erro: 'Não foi possível carregar os dados do dashboard.' });
    }
  };
}
