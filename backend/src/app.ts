import express, { Request, Response } from 'express';
import cors from 'cors';
import dashboardRoutes from './routes/dashboard.routes';

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rota de verificação — comprova que o servidor está funcionando
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    mensagem: 'Servidor do Sistema de Acompanhamento de Demandas está funcionando!',
    timestamp: new Date().toISOString(),
  });
});

// Rota de health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    ambiente: process.env.NODE_ENV || 'development',
    uptime: process.uptime(),
  });
});

// Rotas da API
app.use('/api/dashboard', dashboardRoutes);

export default app;
