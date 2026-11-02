// Autor: Marcelo França Michelino de Oliveira — cálculo dos indicadores da tela de dashboard.
import { listarTodas } from '../repositories/demanda.repository';
import { listarProjetos } from '../repositories/projeto.repository';
import { Demanda, PrioridadeDemanda, StatusDemanda, TipoDemanda } from '../types/demanda';
import { Projeto, Usuario } from '../types/dados';
import { podeVerProjeto } from '../utils/permissoes';
import {
  CargaResponsavel,
  Dashboard,
  DemandaComPrazo,
  ItemDistribuicao,
  SituacaoProjeto,
} from '../types/dashboard';

const STATUS: StatusDemanda[] = ['aberta', 'andamento', 'revisao', 'concluida', 'cancelada'];
const TIPOS: TipoDemanda[] = ['tarefa', 'defeito', 'melhoria', 'documentacao'];
const PRIORIDADES: PrioridadeDemanda[] = ['critica', 'alta', 'media', 'baixa'];

// Peso usado para ordenar por prioridade (maior = mais urgente)
const PESO_PRIORIDADE: Record<PrioridadeDemanda, number> = {
  critica: 4,
  alta: 3,
  media: 2,
  baixa: 1,
};

const QUANTIDADE_PROXIMOS_PRAZOS = 5;

// Prazo dentro desta quantidade de dias conta como "vence em breve"
const DIAS_VENCE_EM_BREVE = 7;

const UM_DIA_EM_MS = 24 * 60 * 60 * 1000;

// Data de hoje no formato AAAA-MM-DD, no fuso de São Paulo (toISOString usaria UTC e viraria o dia às 21h).
function dataDeHoje(): string {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
}

// Diferença em dias entre duas datas AAAA-MM-DD (as duas em UTC, para não sofrer com horário de verão)
function diferencaEmDias(de: string, ate: string): number {
  return Math.round((Date.parse(ate) - Date.parse(de)) / UM_DIA_EM_MS);
}

// Demanda "em aberto" é a que ainda não foi concluída nem cancelada
function estaEmAberto(demanda: Demanda): boolean {
  return demanda.status !== 'concluida' && demanda.status !== 'cancelada';
}

// Atrasada é a demanda em aberto cujo prazo já passou
function estaAtrasada(demanda: DemandaComPrazo): boolean {
  return estaEmAberto(demanda) && demanda.diasParaPrazo !== null && demanda.diasParaPrazo < 0;
}

function contar(demandas: Demanda[], status: StatusDemanda): number {
  return demandas.filter((d) => d.status === status).length;
}

function percentual(parte: number, total: number): number {
  return total === 0 ? 0 : Math.round((parte / total) * 1000) / 10;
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
    return { chave, quantidade, percentual: percentual(quantidade, total) };
  });
}

// Prazo mais próximo primeiro; demandas sem prazo vão para o fim
function compararPrazo(a: Demanda, b: Demanda): number {
  if (a.prazo === b.prazo) return 0;
  if (a.prazo === null) return 1;
  if (b.prazo === null) return -1;
  return a.prazo.localeCompare(b.prazo);
}

function compararUrgencia(a: Demanda, b: Demanda): number {
  return PESO_PRIORIDADE[b.prioridade] - PESO_PRIORIDADE[a.prioridade] || compararPrazo(a, b);
}

// Demandas em aberto por responsável: mais carregados primeiro, "sem responsável" sempre por último
function cargaPorResponsavel(abertas: DemandaComPrazo[]): CargaResponsavel[] {
  const porNome = new Map<string | null, CargaResponsavel>();

  abertas.forEach((demanda) => {
    const carga = porNome.get(demanda.responsavel)
      ?? { responsavel: demanda.responsavel, emAberto: 0, atrasadas: 0 };
    carga.emAberto += 1;
    if (estaAtrasada(demanda)) carga.atrasadas += 1;
    porNome.set(demanda.responsavel, carga);
  });

  return [...porNome.values()].sort((a, b) => {
    if (a.responsavel === null) return 1;
    if (b.responsavel === null) return -1;
    return b.emAberto - a.emAberto || b.atrasadas - a.atrasadas || a.responsavel.localeCompare(b.responsavel);
  });
}

// Situação de cada projeto cadastrado, inclusive dos que ainda não têm demandas
function situacaoPorProjeto(demandas: DemandaComPrazo[], projetos: Projeto[]): SituacaoProjeto[] {
  return projetos.map((projeto) => {
    const doProjeto = demandas.filter((d) => d.projetoId === projeto.id);
    const concluidas = contar(doProjeto, 'concluida');
    const naoCanceladas = doProjeto.length - contar(doProjeto, 'cancelada');

    return {
      id: projeto.id,
      nome: projeto.nome,
      total: doProjeto.length,
      emAberto: doProjeto.filter(estaEmAberto).length,
      atrasadas: doProjeto.filter(estaAtrasada).length,
      concluidas,
      percentualConcluido: percentual(concluidas, naoCanceladas),
    };
  });
}

/**
 * Calcula todos os dados exibidos na tela de dashboard a partir da lista de demandas.
 * `hoje` e `projetos` podem ser informados para os testes não dependerem da data atual.
 */
export function montarDashboard(
  demandas: Demanda[],
  hoje: string,
  projetos: Projeto[],
): Dashboard {
  const total = demandas.length;

  const comPrazo: DemandaComPrazo[] = demandas.map((d) => ({
    ...d,
    diasParaPrazo: d.prazo === null ? null : diferencaEmDias(hoje, d.prazo),
  }));
  const abertas = comPrazo.filter(estaEmAberto);
  const atrasadas = abertas.filter(estaAtrasada);

  const vencemEmBreve = abertas.filter(
    (d) => d.diasParaPrazo !== null && d.diasParaPrazo >= 0 && d.diasParaPrazo <= DIAS_VENCE_EM_BREVE,
  );

  // Prazos ainda por vir; as atrasadas ficam na lista de atenção
  const proximosPrazos = abertas
    .filter((d) => d.diasParaPrazo !== null && d.diasParaPrazo >= 0)
    .sort(compararPrazo)
    .slice(0, QUANTIDADE_PROXIMOS_PRAZOS);

  // Atrasadas (de qualquer prioridade) primeiro; depois críticas e altas em dia
  const urgentesEmDia = abertas.filter(
    (d) => !estaAtrasada(d) && PESO_PRIORIDADE[d.prioridade] >= PESO_PRIORIDADE.alta,
  );
  const atencao = [...atrasadas.sort(compararUrgencia), ...urgentesEmDia.sort(compararUrgencia)];

  return {
    hoje,
    resumo: {
      total,
      emAberto: abertas.length,
      emAndamento: contar(demandas, 'andamento'),
      emRevisao: contar(demandas, 'revisao'),
      concluidas: contar(demandas, 'concluida'),
      criticasEmAberto: abertas.filter((d) => d.prioridade === 'critica').length,
      atrasadas: atrasadas.length,
      vencemEmBreve: vencemEmBreve.length,
    },
    porStatus: distribuir(STATUS, total, (d) => d.status, demandas),
    porTipo: distribuir(TIPOS, total, (d) => d.tipo, demandas),
    porPrioridade: distribuir(PRIORIDADES, total, (d) => d.prioridade, demandas),
    porResponsavel: cargaPorResponsavel(abertas),
    porProjeto: situacaoPorProjeto(comPrazo, projetos),
    proximosPrazos,
    atencao,
  };
}

// Busca no MySQL as demandas e os projetos e monta o dashboard.
// Cada usuário só vê os números dos projetos que pode ver (Administrador vê todos).
// O cálculo continua todo em montarDashboard; esta função só carrega os dados do banco.
export async function carregarDashboard(usuario: Usuario): Promise<Dashboard> {
  const demandas = (await listarTodas()).filter((d) => podeVerProjeto(usuario, d.projetoId));
  const projetos = (await listarProjetos()).filter((p) => podeVerProjeto(usuario, p.id));
  return montarDashboard(demandas, dataDeHoje(), projetos);
}
