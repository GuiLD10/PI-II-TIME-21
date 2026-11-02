// Autor: Marcelo França Michelino de Oliveira — respostas HTTP da tela de dashboard.
import { Request, Response } from 'express';
import { carregarDashboard } from '../services/dashboard.service';
import { Dashboard } from '../types/dashboard';

// As funções agora são async e usam carregarDashboard,
// que lê as demandas e os projetos do MySQL.

// GET /api/dashboard — dados consolidados da tela de dashboard
export async function obterDashboard(_req: Request, res: Response): Promise<void> {
  try {
    res.status(200).json(await carregarDashboard(res.locals.usuario));
  } catch (erro) {
    console.error('Erro ao montar o dashboard:', erro);
    res.status(500).json({ erro: 'Não foi possível carregar os dados do dashboard.' });
  }
}

// Cria o handler de uma seção do dashboard (ex.: GET /api/dashboard/resumo).
// A resposta traz `hoje` junto, para quem consome saber a data usada nos prazos.
export function obterSecao(secao: Exclude<keyof Dashboard, 'hoje'>) {
  return async (_req: Request, res: Response): Promise<void> => {
    try {
      const dashboard = await carregarDashboard(res.locals.usuario);
      res.status(200).json({ hoje: dashboard.hoje, [secao]: dashboard[secao] });
    } catch (erro) {
      console.error(`Erro ao montar a seção "${secao}" do dashboard:`, erro);
      res.status(500).json({ erro: 'Não foi possível carregar os dados do dashboard.' });
    }
  };
}
