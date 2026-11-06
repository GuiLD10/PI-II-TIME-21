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

// Administrador vê tudo (item 2.1.1). Líder e Membro veem só os projetos aos quais estão vinculados.
export function podeVerProjeto(usuario: Usuario, projetoId: string): boolean {
  return usuario.perfil === 'Administrador' || usuario.projetoIds.includes(projetoId);
}

// Criar, editar, cancelar e mudar responsável/prioridade/prazo:
// Administrador em qualquer projeto; Líder nos projetos aos quais está vinculado (item 2.1.2); Membro nunca.
export function podeGerenciar(usuario: Usuario, projetoId: string): boolean {
  if (usuario.perfil === 'Administrador') return true;
  return usuario.perfil === 'Líder de Projeto' && usuario.projetoIds.includes(projetoId);
}

// Informações estruturais (criar projeto, escolher o líder, montar a equipe, cadastrar
// usuários e mudar perfis): só o Administrador. O escopo não dá isso ao Líder nem ao Membro.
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
