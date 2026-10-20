// Autor: Guilherme Lange Dallora — dados em memória compartilhados pela API.
import { Demanda } from "../types/demanda";
import { Comentario, Projeto, Usuario } from "../types/dados";

// Marcelo França Michelino de Oliveira — data relativa a hoje (AAAA-MM-DD, fuso de São Paulo),
// para as demandas de exemplo do dashboard sempre terem prazos pela frente.
function diasAPartirDeHoje(dias: number): string {
  const hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
  const data = new Date(hoje + 'T12:00:00Z');
  data.setUTCDate(data.getUTCDate() + dias);
  return data.toISOString().slice(0, 10);
}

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
    responsavel: 'Mateus',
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
    responsavel: 'Marcelo',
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
    responsavel: 'Mateus',
    criacao: '2026-08-22',
    prazo: '2026-09-10',
  },
  // Marcelo França Michelino de Oliveira — demandas com prazo pela frente para o painel
  // "Próximos prazos" do dashboard. As datas acompanham o dia atual (veja diasAPartirDeHoje).
  {
    id: 'DEM-0234',
    titulo: 'Revisar layout da tela de login',
    tipo: 'melhoria',
    prioridade: 'media',
    status: 'andamento',
    projeto: 'DemandTrack Web',
    responsavel: 'Marcelo',
    criacao: diasAPartirDeHoje(-6),
    prazo: diasAPartirDeHoje(1),
  },
  {
    id: 'DEM-0235',
    titulo: 'Criar índices na tabela de demandas',
    tipo: 'tarefa',
    prioridade: 'alta',
    status: 'aberta',
    projeto: 'DemandTrack API',
    responsavel: 'Guilherme',
    criacao: diasAPartirDeHoje(-3),
    prazo: diasAPartirDeHoje(4),
  },
  {
    id: 'DEM-0236',
    titulo: 'Corrigir colunas cortadas da tabela no celular',
    tipo: 'defeito',
    prioridade: 'critica',
    status: 'andamento',
    projeto: 'DemandTrack Web',
    responsavel: 'Mateus',
    criacao: diasAPartirDeHoje(-2),
    prazo: diasAPartirDeHoje(6),
  },
  {
    id: 'DEM-0237',
    titulo: 'Criar tela de listagem de projetos',
    tipo: 'tarefa',
    prioridade: 'media',
    status: 'aberta',
    projeto: 'DemandTrack Web',
    responsavel: 'Guilherme',
    criacao: diasAPartirDeHoje(-1),
    prazo: diasAPartirDeHoje(12),
  },
  {
    id: 'DEM-0238',
    titulo: 'Documentar rota de login',
    tipo: 'documentacao',
    prioridade: 'baixa',
    status: 'aberta',
    projeto: 'DemandTrack API',
    responsavel: null,
    criacao: diasAPartirDeHoje(-1),
    prazo: diasAPartirDeHoje(22),
  },
];

// Bruno Arias Alves Cruz — e-mails de exemplo para demonstrar os três perfis no login.
// Guilherme, Mateus e Marcelo representam a equipe; a última conta serve só à demonstração.
// Esta lista contém somente os dados que podem aparecer nas respostas da API.
export const usuarios: Usuario[] = [
  { id: 'USR-001', nome: 'Guilherme', email: 'guilherme@demandtrack.com', perfil: 'Administrador', projetoIds: ['demandtrack-web', 'demandtrack-api'] },
  { id: 'USR-002', nome: 'Mateus', email: 'mateus@demandtrack.com', perfil: 'Líder de Projeto', projetoIds: ['demandtrack-web', 'demandtrack-api'] },
  { id: 'USR-004', nome: 'Marcelo', email: 'marcelo@demandtrack.com', perfil: 'Membro da Equipe', projetoIds: ['demandtrack-web', 'demandtrack-api'] },
  // Conta de demonstração solicitada por Bruno para testar pela tela de login.
  { id: 'USR-005', nome: 'Usuário de Teste', email: 'teste@gmail.com', perfil: 'Membro da Equipe', projetoIds: ['demandtrack-web'] },
];

// Bruno Arias Alves Cruz — senhas fictícias para os testes da Reunião 4.
// Elas ficam separadas dos dados públicos para não aparecerem em usuários ou comentários.
// A comparação direta serve apenas para esta demonstração em memória, não para produção.
export const credenciaisTeste = [
  { usuarioId: 'USR-001', senha: '123456' },
  { usuarioId: 'USR-002', senha: '123456' },
  { usuarioId: 'USR-004', senha: '123456' },
  { usuarioId: 'USR-005', senha: '123456' },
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
  'DEM-0234': 'Ajustar espaçamentos e contraste dos campos e botões da tela de login.',
  'DEM-0235': 'Criar índices para as colunas usadas nos filtros da listagem de demandas.',
  'DEM-0236': 'Em telas pequenas, as últimas colunas da tabela de demandas ficam cortadas.',
  'DEM-0237': 'Criar a tela de projetos que o menu lateral já referencia.',
  'DEM-0238': 'Descrever o corpo, as respostas e os erros da rota POST /login.',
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
