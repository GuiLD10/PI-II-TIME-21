/**
 * Autor: Bruno Arias Alves Cruz
 * O controller recebe a requisição e devolve a resposta HTTP em JSON.
 * As funções são async porque esperam (await) a resposta do banco.
 * No Express 5, um erro dentro de função async vai direto para o tratador de erros do app.ts.
 */
import { Request, Response } from 'express';
import { autenticarUsuario, cadastrarUsuario, listarUsuarios, mudarPerfil } from '../services/usuario.service';

export async function listar(_req: Request, res: Response): Promise<void> {
  // O service filtra pelo perfil de quem está logado.
  const usuarios = await listarUsuarios(res.locals.usuario);
  res.status(200).json({ dados: usuarios, total: usuarios.length });
}

export async function entrar(req: Request, res: Response): Promise<void> {
  // Se houver erro, ErroHttp será tratado pelo middleware já existente em app.ts.
  const usuario = await autenticarUsuario(req.body);
  res.status(200).json({ dados: usuario });
}

// POST /usuarios — 201 com o usuário criado (sem senha).
export async function cadastrar(req: Request, res: Response): Promise<void> {
  const usuario = await cadastrarUsuario(req.body, res.locals.usuario);
  res.status(201).json({ dados: usuario });
}

// PATCH /usuarios/:id/perfil — 200 com o usuário já com o perfil novo.
export async function alterarPerfil(req: Request, res: Response): Promise<void> {
  const usuario = await mudarPerfil(String(req.params.id), req.body, res.locals.usuario);
  res.status(200).json({ dados: usuario });
}
