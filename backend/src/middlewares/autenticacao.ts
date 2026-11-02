/**
 * Autor: Bruno Arias Alves Cruz
 * Middleware que identifica o usuário logado em cada requisição.
 *
 * Depois do login, a tela guarda o usuário e envia o id dele no cabeçalho
 * "X-Usuario-Id" em todas as requisições (veja frontend/js/api.js).
 * Aqui buscamos esse usuário no banco e o guardamos em res.locals.usuario,
 * para os controllers saberem quem está fazendo a ação.
 *
 * Observação: é uma forma simplificada para o projeto acadêmico.
 * Num sistema real usaríamos um token assinado (por exemplo, JWT).
 */
import { NextFunction, Request, Response } from 'express';
import { buscarPorId } from '../repositories/usuario.repository';
import { ErroHttp } from '../utils/erro-http';

export async function autenticar(req: Request, res: Response, next: NextFunction): Promise<void> {
  const id = req.header('X-Usuario-Id');
  const usuario = id ? await buscarPorId(id) : undefined;
  if (!usuario) {
    throw new ErroHttp(401, 'Faça login para continuar.');
  }
  res.locals.usuario = usuario;
  next(); // segue para a rota
}
