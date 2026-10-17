// Autor: Guilherme Lange Dallora — configuração do Express e tratamento de respostas da API.
import express, { ErrorRequestHandler, Request, Response } from 'express';
import cors from 'cors';
import path from 'node:path';
import dashboardRoutes from './routes/dashboard.routes';
import demandaRoutes from './routes/demanda.routes';
import dadosRoutes from './routes/dados.routes';
import { ErroHttp } from './utils/erro-http';

const app = express();
app.set('query parser', 'extended');
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    mensagem: 'Servidor do Sistema de Acompanhamento de Demandas está funcionando!',
    timestamp: new Date().toISOString(),
  });
});
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok', ambiente: process.env.NODE_ENV || 'development', uptime: process.uptime(),
  });
});

app.use('/api/dashboard', dashboardRoutes);
// As rotas sem prefixo atendem ao enunciado; /api mantém a convenção do dashboard.
app.use(['/demandas', '/api/demandas'], demandaRoutes);
app.use('/api', dadosRoutes);
app.use(dadosRoutes);
// Permite testar as telas no mesmo servidor, sem instalar outro servidor HTTP.
app.use('/frontend', express.static(path.resolve(__dirname, '../../frontend')));

app.use((_req, res) => { res.status(404).json({ erro: 'Rota não encontrada.' }); });

const tratarErro: ErrorRequestHandler = (erro, _req, res, _next) => {
  if (erro instanceof ErroHttp) {
    res.status(erro.status).json({ erro: erro.message });
    return;
  }
  if (erro.type === 'entity.parse.failed') {
    res.status(400).json({ erro: 'JSON inválido.' });
    return;
  }
  if (erro.type === 'entity.too.large') {
    res.status(413).json({ erro: 'Corpo da requisição excede o limite permitido.' });
    return;
  }
  console.error('Erro ao processar requisição:', erro);
  res.status(500).json({ erro: 'Erro interno do servidor.' });
};
app.use(tratarErro);
export default app;
