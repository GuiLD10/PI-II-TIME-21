// Autor: Guilherme Lange Dallora — rotas de demandas e comentários.
import { Router } from 'express';
import { listar, detalhar, comentariosDaDemanda, comentar } from '../controllers/demanda.controller';
// Mateus Giroto Mergulhão — POST /demandas (cadastro).
import { cadastrar, editar } from '../controllers/demanda-cadastro.controller';
import { mudarStatus, historico } from '../controllers/demanda-status.controller';
import { autenticar } from '../middlewares/autenticacao';

const router = Router();
// Todas as rotas de demandas exigem usuário logado (cabeçalho X-Usuario-Id).
router.use(autenticar);
router.get('/', listar);
router.post('/', cadastrar);
router.get('/:id', detalhar);
router.put('/:id', editar);                 // editar dados, responsável, prioridade e prazo
router.patch('/:id/status', mudarStatus);   // mudar status ou cancelar (sem DELETE)
router.get('/:id/historico', historico);
router.get('/:id/comentarios', comentariosDaDemanda);
router.post('/:id/comentarios', comentar);
export default router;
