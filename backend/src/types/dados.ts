// Autor: Guilherme Lange Dallora — entidades dos dados de teste compartilhados.
export interface Usuario {
  id: string;
  nome: string;
  // Bruno Arias Alves Cruz — o e-mail identifica o usuário na rota de login.
  email: string;
  perfil: Perfil;
  projetoIds: string[];
  // Bruno Arias Alves Cruz — projetos em que este usuário é o líder (projetos.lider_id).
  liderDe: string[];
}

// Bruno Arias Alves Cruz — os três perfis do escopo (item 2.1).
export type Perfil = 'Administrador' | 'Líder de Projeto' | 'Membro da Equipe';
export const PERFIS: Perfil[] = ['Administrador', 'Líder de Projeto', 'Membro da Equipe'];

export interface Projeto {
  id: string;
  nome: string;
  descricao: string;
  liderId: string;
  // Bruno Arias Alves Cruz — ids dos usuários na equipe do projeto (o líder também entra).
  equipeIds: string[];
}

export interface Comentario {
  id: number; // gerado pelo AUTO_INCREMENT do MySQL
  demandaId: string;
  usuarioId: string;
  texto: string;
  criadoEm: string;
}
