// Autor: Marcelo França Michelino de Oliveira — rotas da tela de dashboard.
import { Router } from 'express';
import { obterDashboard, obterSecao } from '../controllers/dashboard.controller';
import { autenticar } from '../middlewares/autenticacao';

const router = Router();

// Só usuários logados veem o dashboard; cada um vê os números dos seus projetos.
router.use(autenticar);

// Tudo de uma vez (usado pela tela frontend/pages/dashboard.html)
router.get('/', obterDashboard);

// Cada bloco da tela separado, para consultar só o que precisar
router.get('/resumo', obterSecao('resumo'));
router.get('/status', obterSecao('porStatus'));
router.get('/tipos', obterSecao('porTipo'));
router.get('/prioridades', obterSecao('porPrioridade'));
router.get('/responsaveis', obterSecao('porResponsavel'));
router.get('/projetos', obterSecao('porProjeto'));
router.get('/prazos', obterSecao('proximosPrazos'));
router.get('/atencao', obterSecao('atencao'));

export default router;
