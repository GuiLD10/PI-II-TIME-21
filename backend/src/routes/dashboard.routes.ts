// Autor: Marcelo França Michelino de Oliveira — rotas da tela de dashboard.
import { Router } from 'express';
import { obterDashboard, obterSecao } from '../controllers/dashboard.controller';

const router = Router();

// Tudo de uma vez (usado pela tela frontend/pages/dashboard.html)
router.get('/', obterDashboard);

// Cada bloco da tela separado, para consultar só o que precisar
router.get('/resumo', obterSecao('resumo'));
router.get('/status', obterSecao('porStatus'));
router.get('/tipos', obterSecao('porTipo'));
router.get('/responsaveis', obterSecao('porResponsavel'));
router.get('/projetos', obterSecao('porProjeto'));
router.get('/prazos', obterSecao('proximosPrazos'));
router.get('/atencao', obterSecao('atencao'));

export default router;
