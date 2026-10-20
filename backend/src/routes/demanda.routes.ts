// Autor: Guilherme Lange Dallora — rotas públicas desta etapa com dados em memória.
import { Router } from 'express';
import { listar, detalhar, comentariosDaDemanda, comentar } from '../controllers/demanda.controller';
// Mateus Giroto Mergulhão — POST /demandas (cadastro).
import { cadastrar } from '../controllers/demanda-cadastro.controller';

const router = Router();
router.get('/', listar);
router.post('/', cadastrar);
router.get('/:id', detalhar);
router.get('/:id/comentarios', comentariosDaDemanda);
router.post('/:id/comentarios', comentar);
export default router;