// Tipos da resposta do dashboard

import { Demanda, StatusDemanda, TipoDemanda } from './demanda';

export interface ResumoDashboard {
  total: number;
  emAndamento: number;
  emRevisao: number;
  concluidas: number;
  criticasEmAberto: number;
}

export interface ItemDistribuicao<Chave extends string> {
  chave: Chave;
  quantidade: number;
  percentual: number; // 0 a 100, uma casa decimal
}

export interface Dashboard {
  resumo: ResumoDashboard;
  porStatus: ItemDistribuicao<StatusDemanda>[];
  porTipo: ItemDistribuicao<TipoDemanda>[];
  recentes: Demanda[];
  atencao: Demanda[];
}
