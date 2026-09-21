import { Demanda } from '../types/demanda';

/**
 * Repositório de demandas.
 *
 * Enquanto o banco de dados não está definido (MySQL ou Oracle), as demandas
 * ficam em memória, com os mesmos dados de exemplo exibidos no frontend.
 * Ao integrar o banco, só esta camada precisa ser trocada.
 */
const demandas: Demanda[] = [
  {
    id: 'DEM-0231',
    titulo: 'Corrigir erro no filtro por responsável',
    tipo: 'defeito',
    prioridade: 'alta',
    status: 'andamento',
    projeto: 'DemandTrack Web',
    responsavel: 'Guilherme',
    criacao: '2026-08-25',
    prazo: '2026-09-15',
  },
  {
    id: 'DEM-0230',
    titulo: 'Implementar API de feriados nacionais',
    tipo: 'tarefa',
    prioridade: 'critica',
    status: 'revisao',
    projeto: 'DemandTrack API',
    responsavel: 'Ana',
    criacao: '2026-08-20',
    prazo: '2026-09-02',
  },
  {
    id: 'DEM-0219',
    titulo: 'Ajustar responsividade do dashboard',
    tipo: 'melhoria',
    prioridade: 'media',
    status: 'concluida',
    projeto: 'DemandTrack Web',
    responsavel: 'Pedro',
    criacao: '2026-08-10',
    prazo: '2026-08-28',
  },
  {
    id: 'DEM-0198',
    titulo: 'Documentar endpoints da API de demandas',
    tipo: 'documentacao',
    prioridade: 'baixa',
    status: 'aberta',
    projeto: 'DemandTrack API',
    responsavel: null,
    criacao: '2026-08-01',
    prazo: null,
  },
  {
    id: 'DEM-0225',
    titulo: 'Implementar autenticação JWT no backend',
    tipo: 'tarefa',
    prioridade: 'critica',
    status: 'andamento',
    projeto: 'DemandTrack API',
    responsavel: 'Marcelo',
    criacao: '2026-08-18',
    prazo: '2026-09-05',
  },
  {
    id: 'DEM-0201',
    titulo: 'Tela de exportação de relatórios',
    tipo: 'tarefa',
    prioridade: 'baixa',
    status: 'cancelada',
    projeto: 'DemandTrack Web',
    responsavel: null,
    criacao: '2026-08-05',
    prazo: null,
  },
  {
    id: 'DEM-0233',
    titulo: 'Adicionar validação de prazo com API de feriados',
    tipo: 'melhoria',
    prioridade: 'alta',
    status: 'aberta',
    projeto: 'DemandTrack Web',
    responsavel: 'Guilherme',
    criacao: '2026-08-29',
    prazo: '2026-09-20',
  },
  {
    id: 'DEM-0228',
    titulo: 'Corrigir badge de cancelada sem riscado',
    tipo: 'defeito',
    prioridade: 'media',
    status: 'revisao',
    projeto: 'DemandTrack Web',
    responsavel: 'Ana',
    criacao: '2026-08-22',
    prazo: '2026-09-10',
  },
];

export function listarTodas(): Demanda[] {
  return [...demandas];
}
