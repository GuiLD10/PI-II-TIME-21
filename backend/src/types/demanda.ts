// Autor: Guilherme Lange Dallora — campos completos da demanda e valores aceitos.
// Tipos do domínio de demandas — espelham os valores usados no frontend

export type StatusDemanda = 'aberta' | 'andamento' | 'revisao' | 'concluida' | 'cancelada';

export type PrioridadeDemanda = 'critica' | 'alta' | 'media' | 'baixa';

export type TipoDemanda = 'tarefa' | 'defeito' | 'melhoria' | 'documentacao';

export interface Demanda {
  id: string;
  titulo: string;
  descricao: string;
  tipo: TipoDemanda;
  prioridade: PrioridadeDemanda;
  status: StatusDemanda;
  projeto: string;
  projetoId: string;
  responsavel: string | null;
  responsavelId: string | null;
  criadorId: string;
  criacao: string; // AAAA-MM-DD
  atualizacao: string;
  prazo: string | null; // AAAA-MM-DD
}

// Dados que o cadastro envia ao banco.
// Os outros campos (id, status e datas) são definidos pelo repository e pelo MySQL.
export type NovaDemanda = Pick<Demanda,
  'titulo' | 'descricao' | 'tipo' | 'prioridade' | 'projetoId' | 'responsavelId' | 'criadorId' | 'prazo'>;
