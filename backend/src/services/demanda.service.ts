// Autor: Guilherme Lange Dallora — filtros, busca e ordenação executados no servidor.
import { listarTodas, buscarPorId } from '../repositories/demanda.repository';
import { ErroHttp } from '../utils/erro-http';
import { podeVerProjeto } from '../utils/permissoes';
import { Usuario } from '../types/dados';

export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

const statusAceitos: Record<string, string> = {
  aberta: 'aberta', andamento: 'andamento', 'em andamento': 'andamento',
  revisao: 'revisao', 'em revisao': 'revisao', concluida: 'concluida', cancelada: 'cancelada',
};
const prioridades = ['critica', 'alta', 'media', 'baixa'];
const tipos = ['tarefa', 'defeito', 'melhoria', 'documentacao'];
const camposOrdenacao = ['prioridade', 'criacao', 'prazo', 'status'];

// Async: as demandas agora são lidas do MySQL antes de filtrar.
export async function listarDemandas(query: Record<string, unknown>, usuario: Usuario) {
  // Rejeita parâmetros repetidos, arrays e objetos para evitar filtros ambíguos.
  const parametro = (nome: string, padrao = ''): string => {
    const valor = query[nome];
    if (valor === undefined) return padrao;
    if (typeof valor !== 'string') throw new ErroHttp(400, 'O parâmetro ' + nome + ' deve ser um texto único.');
    return normalizar(valor);
  };
  const statusInformado = parametro('status');
  const status = Object.hasOwn(statusAceitos, statusInformado) ? statusAceitos[statusInformado] : '';
  const prioridade = parametro('prioridade');
  const tipo = parametro('tipo');
  if (statusInformado && !status) throw new ErroHttp(400, 'Status inválido.');
  if (prioridade && !prioridades.includes(prioridade)) throw new ErroHttp(400, 'Prioridade inválida. Use Crítica, Alta, Média ou Baixa.');
  if (tipo && !tipos.includes(tipo)) throw new ErroHttp(400, 'Tipo inválido. Use Tarefa, Defeito, Melhoria ou Documentação.');

  const projeto = parametro('projeto');
  const responsavel = parametro('responsavel');
  const busca = parametro('busca');
  const ordenarPor = parametro('ordenarPor', 'criacao');
  const ordem = parametro('ordem', ordenarPor === 'criacao' || ordenarPor === 'prioridade' ? 'desc' : 'asc');
  if (!camposOrdenacao.includes(ordenarPor)) throw new ErroHttp(400, 'Ordenação inválida. Use prioridade, criacao, prazo ou status.');
  if (!['asc', 'desc'].includes(ordem)) throw new ErroHttp(400, 'Ordem inválida. Use asc ou desc.');

  // Cada perfil só recebe as demandas dos projetos que pode ver (veja utils/permissoes.ts).
  const dados = (await listarTodas()).filter((demanda) =>
    podeVerProjeto(usuario, demanda.projetoId) &&
    (!status || demanda.status === status) &&
    (!prioridade || demanda.prioridade === prioridade) &&
    (!tipo || demanda.tipo === tipo) &&
    (!projeto || normalizar(demanda.projeto) === projeto || normalizar(demanda.projetoId) === projeto) &&
    (!responsavel || (responsavel === 'nao-atribuido'
      ? demanda.responsavelId === null
      : normalizar(demanda.responsavel ?? '') === responsavel || normalizar(demanda.responsavelId ?? '') === responsavel)) &&
    (!busca || normalizar(demanda.titulo).includes(busca) || normalizar(demanda.descricao).includes(busca))
  );

  const peso = { critica: 4, alta: 3, media: 2, baixa: 1 };
  const direcao = ordem === 'asc' ? 1 : -1;
  dados.sort((a, b) => {
    // Prazos não definidos ficam sempre no fim, em ambas as direções.
    if (ordenarPor === 'prazo') {
      if (a.prazo === null && b.prazo === null) return a.id.localeCompare(b.id);
      if (a.prazo === null) return 1;
      if (b.prazo === null) return -1;
    }
    const comparacao = ordenarPor === 'prioridade'
      ? peso[a.prioridade] - peso[b.prioridade]
      : String(a[ordenarPor as 'criacao' | 'prazo' | 'status'])
        .localeCompare(String(b[ordenarPor as 'criacao' | 'prazo' | 'status']), 'pt-BR');
    return comparacao * direcao || a.id.localeCompare(b.id);
  });
  return { dados, total: dados.length };
}

export async function obterDemanda(id: string, usuario: Usuario) {
  const demanda = await buscarPorId(id);
  if (!demanda) throw new ErroHttp(404, 'Demanda não encontrada.');
  // Líder e Membro não acessam demandas de projetos aos quais não estão vinculados.
  if (!podeVerProjeto(usuario, demanda.projetoId)) throw new ErroHttp(403, 'Você não tem acesso a esta demanda.');
  return demanda;
}
