/**
 * Autor: Bruno Arias Alves Cruz
 * Regras de permissão dos três perfis e do ciclo de vida da demanda (itens 2.1 e 2.2.4 do escopo).
 * Todas as regras de "quem pode fazer o quê" ficam neste arquivo.
 */
import { Usuario } from '../types/dados';
import { Demanda, StatusDemanda } from '../types/demanda';

// Ciclo de vida: para quais status cada status pode ir.
// - Não existe "concluida" saindo de "andamento": precisa passar por "revisao".
// - Nada volta para "aberta".
// - Cancelar pode a qualquer momento, menos depois de concluída (ou já cancelada).
export const TRANSICOES: Record<StatusDemanda, StatusDemanda[]> = {
  aberta: ['andamento', 'cancelada'],
  andamento: ['revisao', 'cancelada'],
  revisao: ['concluida', 'andamento', 'cancelada'],
  concluida: [],
  cancelada: [],
};

// Transições que o Membro da Equipe pode fazer (só nas demandas atribuídas a ele).
const TRANSICOES_MEMBRO: Record<string, StatusDemanda> = {
  aberta: 'andamento',
  andamento: 'revisao',
};

// Administrador vê tudo. Líder e Membro veem só os projetos aos quais estão vinculados
// (e o líder sempre vê o projeto que ele lidera).
export function podeVerProjeto(usuario: Usuario, projetoId: string): boolean {
  return usuario.perfil === 'Administrador' || usuario.projetoIds.includes(projetoId) ||
    usuario.liderDe.includes(projetoId);
}

// Criar, editar, cancelar e mudar responsável/prioridade/prazo, e montar a equipe do projeto:
// Administrador em qualquer projeto; Líder só nos projetos que ELE lidera; Membro nunca.
// (Um líder que só participa do projeto de outro líder não gerencia esse projeto.)
export function podeGerenciar(usuario: Usuario, projetoId: string): boolean {
  if (usuario.perfil === 'Administrador') return true;
  return usuario.perfil === 'Líder de Projeto' && usuario.liderDe.includes(projetoId);
}

// Criar projetos, escolher o líder, cadastrar usuários e mudar perfis: só o Administrador.
export function ehAdministrador(usuario: Usuario): boolean {
  return usuario.perfil === 'Administrador';
}

// Lista os status para os quais ESTE usuário pode levar ESTA demanda agora.
export function proximosStatus(usuario: Usuario, demanda: Demanda): StatusDemanda[] {
  if (podeGerenciar(usuario, demanda.projetoId)) {
    return TRANSICOES[demanda.status];
  }
  // Membro: só a próxima etapa, e só se a demanda for dele.
  const proximo = TRANSICOES_MEMBRO[demanda.status];
  if (usuario.perfil === 'Membro da Equipe' && demanda.responsavelId === usuario.id && proximo) {
    return [proximo];
  }
  return [];
}
