import { listarTodas } from '../repositories/demanda.repository';
import { Demanda, PrioridadeDemanda, StatusDemanda, TipoDemanda } from '../types/demanda';
import { Dashboard, ItemDistribuicao } from '../types/dashboard';

const STATUS: StatusDemanda[] = ['aberta', 'andamento', 'revisao', 'concluida', 'cancelada'];
const TIPOS: TipoDemanda[] = ['tarefa', 'defeito', 'melhoria', 'documentacao'];

// Peso usado para ordenar por prioridade (maior = mais urgente)
const PESO_PRIORIDADE: Record<PrioridadeDemanda, number> = {
  critica: 4,
  alta: 3,
  media: 2,
  baixa: 1,
};

const QUANTIDADE_RECENTES = 5;

// Demanda "em aberto" é a que ainda não foi concluída nem cancelada
function estaEmAberto(demanda: Demanda): boolean {
  return demanda.status !== 'concluida' && demanda.status !== 'cancelada';
}

function contar(demandas: Demanda[], status: StatusDemanda): number {
  return demandas.filter((d) => d.status === status).length;
}

// Conta as demandas por chave e calcula o percentual sobre o total
function distribuir<Chave extends string>(
  chaves: Chave[],
  total: number,
  obterChave: (demanda: Demanda) => Chave,
  demandas: Demanda[],
): ItemDistribuicao<Chave>[] {
  return chaves.map((chave) => {
    const quantidade = demandas.filter((d) => obterChave(d) === chave).length;
    const percentual = total === 0 ? 0 : Math.round((quantidade / total) * 1000) / 10;
    return { chave, quantidade, percentual };
  });
}

// Prazo mais próximo primeiro; demandas sem prazo vão para o fim
function compararPrazo(a: Demanda, b: Demanda): number {
  if (a.prazo === b.prazo) return 0;
  if (a.prazo === null) return 1;
  if (b.prazo === null) return -1;
  return a.prazo.localeCompare(b.prazo);
}

/**
 * Calcula todos os dados exibidos na tela de dashboard a partir da lista de demandas.
 */
export function montarDashboard(demandas: Demanda[] = listarTodas()): Dashboard {
  const total = demandas.length;

  const criticasEmAberto = demandas.filter(
    (d) => d.prioridade === 'critica' && estaEmAberto(d),
  ).length;

  const recentes = [...demandas]
    .sort((a, b) => b.criacao.localeCompare(a.criacao))
    .slice(0, QUANTIDADE_RECENTES);

  // Críticas e altas ainda em aberto: mais urgentes primeiro, depois prazo mais próximo
  const atencao = demandas
    .filter((d) => estaEmAberto(d) && PESO_PRIORIDADE[d.prioridade] >= PESO_PRIORIDADE.alta)
    .sort((a, b) => PESO_PRIORIDADE[b.prioridade] - PESO_PRIORIDADE[a.prioridade] || compararPrazo(a, b));

  return {
    resumo: {
      total,
      emAndamento: contar(demandas, 'andamento'),
      emRevisao: contar(demandas, 'revisao'),
      concluidas: contar(demandas, 'concluida'),
      criticasEmAberto,
    },
    porStatus: distribuir(STATUS, total, (d) => d.status, demandas),
    porTipo: distribuir(TIPOS, total, (d) => d.tipo, demandas),
    recentes,
    atencao,
  };
}
