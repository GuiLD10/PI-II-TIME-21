// Autor: Guilherme Lange Dallora — consultas auxiliares para os filtros e autores de teste.
import { Router } from 'express';
import { projetos, usuarios } from '../data/dados-teste';

const router = Router();
router.get('/projetos', (_req, res) => { res.json({ dados: projetos, total: projetos.length }); });
router.get('/usuarios', (_req, res) => { res.json({ dados: usuarios, total: usuarios.length }); });
export default router;
