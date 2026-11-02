// Autor: Marcelo França Michelino de Oliveira — tipos da resposta do dashboard.

import { Demanda, PrioridadeDemanda, StatusDemanda, TipoDemanda } from './demanda';

export interface ResumoDashboard {
  total: number;
  emAberto: number; // nem concluída nem cancelada
  emAndamento: number;
  emRevisao: number;
  concluidas: number;
  criticasEmAberto: number;
  atrasadas: number; // em aberto com prazo antes de hoje
  vencemEmBreve: number; // em aberto com prazo entre hoje e os próximos 7 dias
}

export interface ItemDistribuicao<Chave extends string> {
  chave: Chave;
  quantidade: number;
  percentual: number; // 0 a 100, uma casa decimal
}

// Demanda com a distância do prazo em dias: negativo = atrasada, 0 = vence hoje, null = sem prazo
export interface DemandaComPrazo extends Demanda {
  diasParaPrazo: number | null;
}

export interface CargaResponsavel {
  responsavel: string | null; // null = demandas sem responsável
  emAberto: number;
  atrasadas: number;
}

export interface SituacaoProjeto {
  id: string;
  nome: string;
  total: number;
  emAberto: number;
  atrasadas: number;
  concluidas: number;
  percentualConcluido: number; // concluídas sobre as não canceladas, 0 a 100
}

export interface Dashboard {
  hoje: string; // AAAA-MM-DD — data usada nos cálculos de prazo
  resumo: ResumoDashboard;
  porStatus: ItemDistribuicao<StatusDemanda>[];
  porTipo: ItemDistribuicao<TipoDemanda>[];
  porPrioridade: ItemDistribuicao<PrioridadeDemanda>[];
  porResponsavel: CargaResponsavel[];
  porProjeto: SituacaoProjeto[];
  proximosPrazos: DemandaComPrazo[];
  atencao: DemandaComPrazo[];
}
