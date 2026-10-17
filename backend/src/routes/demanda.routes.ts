// Autor: Guilherme Lange Dallora — rotas públicas desta etapa com dados em memória.
import { Router } from 'express';
import { listar, detalhar, comentariosDaDemanda, comentar } from '../controllers/demanda.controller';

const router = Router();
router.get('/', listar);
router.get('/:id', detalhar);
router.get('/:id/comentarios', comentariosDaDemanda);
router.post('/:id/comentarios', comentar);
export default router;
