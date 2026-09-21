// Tipos do domínio de demandas — espelham os valores usados no frontend

export type StatusDemanda = 'aberta' | 'andamento' | 'revisao' | 'concluida' | 'cancelada';

export type PrioridadeDemanda = 'critica' | 'alta' | 'media' | 'baixa';

export type TipoDemanda = 'tarefa' | 'defeito' | 'melhoria' | 'documentacao';

export interface Demanda {
  id: string;
  titulo: string;
  tipo: TipoDemanda;
  prioridade: PrioridadeDemanda;
  status: StatusDemanda;
  projeto: string;
  responsavel: string | null;
  criacao: string; // AAAA-MM-DD
  prazo: string | null; // AAAA-MM-DD
}
