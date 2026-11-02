/**
 * Autor: Bruno Arias Alves Cruz
 * Mudança de status (inclusive cancelamento) e consulta do histórico de uma demanda.
 * As regras de quem pode mudar para qual status ficam em utils/permissoes.ts.
 */
import { atualizarStatus } from '../repositories/demanda.repository';
import { listarPorDemanda, registrar } from '../repositories/historico.repository';
import { Usuario } from '../types/dados';
import { Demanda, StatusDemanda } from '../types/demanda';
import { ErroHttp } from '../utils/erro-http';
import { podeGerenciar, proximosStatus, TRANSICOES } from '../utils/permissoes';
import { obterDemanda } from './demanda.service';

const NOMES_STATUS: Record<StatusDemanda, string> = {
  aberta: 'Aberta', andamento: 'Em andamento', revisao: 'Em revisão', concluida: 'Concluída', cancelada: 'Cancelada',
};

// PATCH /demandas/:id/status — corpo: { "status": "andamento" }
export async function alterarStatus(id: string, corpo: unknown, usuario: Usuario): Promise<Demanda> {
  const demanda = await obterDemanda(id, usuario);

  const novo = (corpo as Record<string, unknown> | null)?.status;
  if (typeof novo !== 'string' || !Object.hasOwn(NOMES_STATUS, novo)) {
    throw new ErroHttp(400, 'Status inválido. Use aberta, andamento, revisao, concluida ou cancelada.');
  }
  const status = novo as StatusDemanda;

  // 1º o ciclo de vida: a transição existe? (ex.: andamento → concluida não existe)
  if (!TRANSICOES[demanda.status].includes(status)) {
    throw new ErroHttp(400,
      'Não é possível mudar de "' + NOMES_STATUS[demanda.status] + '" para "' + NOMES_STATUS[status] + '".');
  }
  // 2º o perfil: este usuário pode fazer essa transição?
  if (!proximosStatus(usuario, demanda).includes(status)) {
    throw new ErroHttp(403, 'Seu perfil não permite mudar esta demanda para "' + NOMES_STATUS[status] + '".');
  }

  await atualizarStatus(id, status);
  await registrar(id, usuario.id, 'status', demanda.status, status);
  return obterDemanda(id, usuario);
}

// GET /demandas/:id/historico — todos os perfis com acesso à demanda podem ver.
export async function historicoDaDemanda(id: string, usuario: Usuario) {
  await obterDemanda(id, usuario);
  const dados = await listarPorDemanda(id);
  return { dados, total: dados.length };
}

// O que o usuário logado pode fazer nesta demanda. A tela de detalhes usa
// esta resposta para mostrar só os botões permitidos.
export function permissoesDaDemanda(usuario: Usuario, demanda: Demanda) {
  const encerrada = demanda.status === 'concluida' || demanda.status === 'cancelada';
  const proximos = proximosStatus(usuario, demanda);
  return {
    editar: podeGerenciar(usuario, demanda.projetoId) && !encerrada,
    cancelar: proximos.includes('cancelada'),
    proximosStatus: proximos.filter((status) => status !== 'cancelada'),
  };
}
