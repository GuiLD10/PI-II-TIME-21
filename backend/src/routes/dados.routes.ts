// Autor: Guilherme Lange Dallora — consultas auxiliares para os filtros e autores de teste.
import { Router } from 'express';
import { entrar, listar } from '../controllers/usuario.controller';
// Mateus Giroto Mergulhão — GET /projetos agora usa controller e service próprios.
import { listar as listarProjetos } from '../controllers/projeto.controller';
import { autenticar } from '../middlewares/autenticacao';

const router = Router();
// autenticar: só usuários logados consultam projetos e usuários. O login fica livre.
router.get('/projetos', autenticar, listarProjetos);
// Bruno Arias Alves Cruz — GET consulta os usuários; POST recebe e-mail e senha.
// app.ts registra este arquivo com e sem /api: as duas formas de URL funcionam.
router.get('/usuarios', autenticar, listar);
router.post('/login', entrar);
export default router;