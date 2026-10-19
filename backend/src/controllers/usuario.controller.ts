/**
 * Autor: Bruno Arias Alves Cruz
 * O controller recebe a requisição e devolve a resposta HTTP em JSON.
 */
import { Request, Response } from 'express';
import { autenticarUsuario, listarUsuarios } from '../services/usuario.service';

export function listar(_req: Request, res: Response): void {
  const usuarios = listarUsuarios();
  res.status(200).json({ dados: usuarios, total: usuarios.length });
}

export function entrar(req: Request, res: Response): void {
  // Se houver erro, ErroHttp será tratado pelo middleware já existente em app.ts.
  const usuario = autenticarUsuario(req.body);
  res.status(200).json({ dados: usuario });
}
