// Autor: Guilherme Lange Dallora — consultas auxiliares para os filtros e autores de teste.
import { Router } from 'express';
import { projetos } from '../data/dados-teste';
import { entrar, listar } from '../controllers/usuario.controller';

const router = Router();
router.get('/projetos', (_req, res) => { res.json({ dados: projetos, total: projetos.length }); });
// Bruno Arias Alves Cruz — GET consulta os usuários; POST recebe e-mail e senha.
// app.ts registra este arquivo com e sem /api: as duas formas de URL funcionam.
router.get('/usuarios', listar);
router.post('/login', entrar);
export default router;
