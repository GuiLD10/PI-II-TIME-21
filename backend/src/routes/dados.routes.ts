// Autor: Guilherme Lange Dallora — consultas auxiliares para os filtros e autores de teste.
import { Router } from 'express';
import { entrar, listar } from '../controllers/usuario.controller';
// Mateus Giroto Mergulhão — GET /projetos agora usa controller e service próprios.
import { listar as listarProjetos } from '../controllers/projeto.controller';

const router = Router();
router.get('/projetos', listarProjetos);
// Bruno Arias Alves Cruz — GET consulta os usuários; POST recebe e-mail e senha.
// app.ts registra este arquivo com e sem /api: as duas formas de URL funcionam.
router.get('/usuarios', listar);
router.post('/login', entrar);
export default router;