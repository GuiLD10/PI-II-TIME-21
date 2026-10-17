// Autor: Guilherme Lange Dallora — dados em memória compartilhados pela API.
import { Demanda } from "../types/demanda";
import { Comentario, Projeto, Usuario } from "../types/dados";

const demandasBase: Omit<Demanda, "descricao" | "projetoId" | "responsavelId" | "criadorId" | "atualizacao">[] = [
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

export const usuarios: Usuario[] = [
  { id: 'USR-001', nome: 'Guilherme', perfil: 'Administrador', projetoIds: ['demandtrack-web', 'demandtrack-api'] },
  { id: 'USR-002', nome: 'Ana', perfil: 'Líder de Projeto', projetoIds: ['demandtrack-web', 'demandtrack-api'] },
  { id: 'USR-003', nome: 'Pedro', perfil: 'Membro da Equipe', projetoIds: ['demandtrack-web'] },
  { id: 'USR-004', nome: 'Marcelo', perfil: 'Membro da Equipe', projetoIds: ['demandtrack-api'] },
];

export const projetos: Projeto[] = [
  { id: 'demandtrack-web', nome: 'DemandTrack Web', descricao: 'Interface de acompanhamento de demandas.', liderId: 'USR-002' },
  { id: 'demandtrack-api', nome: 'DemandTrack API', descricao: 'API de gerenciamento de demandas.', liderId: 'USR-002' },
];

const descricoes: Record<string, string> = {
  'DEM-0231': 'O filtro por responsável continua exibindo todas as demandas. Revisar os parâmetros de consulta e combinar os filtros de responsável e projeto.',
  'DEM-0230': 'Integrar o calendário de feriados nacionais para validar datas de entrega.',
  'DEM-0219': 'Adaptar os indicadores e gráficos para dispositivos móveis e tablets.',
  'DEM-0198': 'Documentar os contratos JSON, parâmetros de consulta e códigos HTTP dos endpoints.',
  'DEM-0225': 'Implementar autenticação JWT e verificar as permissões dos três perfis de usuário.',
  'DEM-0201': 'Permitir a exportação de relatórios em CSV. Atividade cancelada após revisão do escopo.',
  'DEM-0233': 'Validar o prazo de finalização considerando dias úteis e feriados nacionais.',
  'DEM-0228': 'Ajustar o estilo visual do status cancelada na tabela e nos detalhes.',
};

// IDs mantêm os vínculos; os nomes são preservados para compatibilidade com o dashboard.
export const demandas: Demanda[] = demandasBase.map((demanda) => ({
  ...demanda,
  descricao: descricoes[demanda.id],
  projetoId: projetos.find((projeto) => projeto.nome === demanda.projeto)!.id,
  responsavelId: usuarios.find((usuario) => usuario.nome === demanda.responsavel)?.id ?? null,
  criadorId: 'USR-002',
  atualizacao: demanda.criacao,
}));

export const comentarios: Comentario[] = [
  { id: 'COM-001', demandaId: 'DEM-0231', usuarioId: 'USR-001', texto: 'Identifiquei o problema no parâmetro de responsável. Vou revisar a filtragem.', criadoEm: '2026-08-25T17:30:00.000Z' },
  { id: 'COM-002', demandaId: 'DEM-0231', usuarioId: 'USR-002', texto: 'Verifique também a combinação com o filtro de projeto.', criadoEm: '2026-08-26T12:15:00.000Z' },
  { id: 'COM-003', demandaId: 'DEM-0231', usuarioId: 'USR-001', texto: 'Vou submeter a correção para revisão.', criadoEm: '2026-08-27T19:42:00.000Z' },
];
