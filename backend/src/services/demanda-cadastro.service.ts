/**
 * Autor: Mateus Giroto Mergulhão
 * Regras do cadastro de demandas (POST /demandas): validação no servidor e campos automáticos.
 */
import { projetos, usuarios } from '../data/dados-teste';
import { inserir } from '../repositories/demanda.repository';
import { Usuario } from '../types/dados';
import { Demanda, PrioridadeDemanda, TipoDemanda } from '../types/demanda';
import { ErroHttp } from '../utils/erro-http';
import { normalizar } from './demanda.service';

// As chaves não têm acento nem maiúsculas: "Documentação" e "documentacao" chegam ao mesmo valor.
const tiposAceitos: Record<string, TipoDemanda> = {
  tarefa: 'tarefa', defeito: 'defeito', melhoria: 'melhoria', documentacao: 'documentacao',
};
const prioridadesAceitas: Record<string, PrioridadeDemanda> = {
  critica: 'critica', alta: 'alta', media: 'media', baixa: 'baixa',
};

const LIMITE_TITULO = 150;
const LIMITE_DESCRICAO = 2000;

// Ainda não existe sessão de login. Até lá, a demanda é criada em nome do Líder de Projeto
// (o mesmo criador usado nas demandas de teste), a menos que o corpo informe um criadorId válido.
const CRIADOR_PADRAO = 'USR-002';

// Campo de texto obrigatório: precisa ser string, não pode ficar em branco nem passar do limite.
function textoObrigatorio(valor: unknown, limite: number, ausente: string, longo: string): string {
  if (typeof valor !== 'string' || valor.trim() === '') {
    throw new ErroHttp(400, ausente);
  }
  const texto = valor.trim();
  if (texto.length > limite) {
    throw new ErroHttp(400, longo);
  }
  return texto;
}

// Campo opcional: ausente, null ou em branco viram null; qualquer outro tipo que não seja texto é erro.
function textoOpcional(valor: unknown, campo: string): string | null {
  if (valor === undefined || valor === null) return null;
  if (typeof valor !== 'string') {
    throw new ErroHttp(400, 'O campo ' + campo + ' deve ser um texto.');
  }
  return valor.trim() === '' ? null : valor.trim();
}

// Confere o formato AAAA-MM-DD e também se a data existe (rejeita, por exemplo, 2026-02-30).
function validarPrazo(prazo: string): void {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(prazo);
  const mensagem = 'Prazo inválido. Use o formato AAAA-MM-DD, com uma data existente.';
  if (!partes) throw new ErroHttp(400, mensagem);
  const [ano, mes, dia] = [Number(partes[1]), Number(partes[2]), Number(partes[3])];
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  if (data.getUTCFullYear() !== ano || data.getUTCMonth() !== mes - 1 || data.getUTCDate() !== dia) {
    throw new ErroHttp(400, mensagem);
  }
}

// Data de hoje no formato AAAA-MM-DD, no fuso de São Paulo (toISOString usaria UTC e viraria o dia às 21h).
function hoje(): string {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
}

export function criarDemanda(corpo: unknown): Demanda {
  // O servidor valida tudo, pois a requisição pode vir de qualquer cliente e não só das telas.
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
    throw new ErroHttp(400, 'Envie um objeto JSON com os dados da demanda.');
  }

  // Campos como status, criacao, atualizacao e id podem vir no corpo, mas são ignorados de propósito.
  const dados = corpo as Record<string, unknown>;

  const titulo = textoObrigatorio(
    dados.titulo, LIMITE_TITULO,
    'Informe o título.', 'O título deve ter no máximo ' + LIMITE_TITULO + ' caracteres.',
  );
  const descricao = textoObrigatorio(
    dados.descricao, LIMITE_DESCRICAO,
    'Informe a descrição.', 'A descrição deve ter no máximo ' + LIMITE_DESCRICAO + ' caracteres.',
  );

  const tipoInformado = textoObrigatorio(dados.tipo, 50, 'Informe o tipo.', 'Tipo inválido.');
  const tipoNormalizado = normalizar(tipoInformado);
  if (!Object.hasOwn(tiposAceitos, tipoNormalizado)) {
    throw new ErroHttp(400, 'Tipo inválido. Use Tarefa, Defeito, Melhoria ou Documentação.');
  }

  const prioridadeInformada = textoObrigatorio(dados.prioridade, 50, 'Informe a prioridade.', 'Prioridade inválida.');
  const prioridadeNormalizada = normalizar(prioridadeInformada);
  if (!Object.hasOwn(prioridadesAceitas, prioridadeNormalizada)) {
    throw new ErroHttp(400, 'Prioridade inválida. Use Crítica, Alta, Média ou Baixa.');
  }

  // O projeto pode ser informado pelo id (demandtrack-web) ou pelo nome (DemandTrack Web).
  const projetoInformado = normalizar(textoObrigatorio(dados.projeto, 100, 'Informe o projeto.', 'Projeto inválido.'));
  const projeto = projetos.find(
    (item) => normalizar(item.id) === projetoInformado || normalizar(item.nome) === projetoInformado,
  );
  if (!projeto) {
    throw new ErroHttp(400, 'O projeto informado não existe.');
  }

  // O responsável é opcional; quando informado, precisa ser um usuário existente (por id ou nome).
  const responsavelInformado = textoOpcional(dados.responsavel, 'responsavel');
  let responsavel: Usuario | null = null;
  if (responsavelInformado !== null) {
    const chave = normalizar(responsavelInformado);
    responsavel = usuarios.find(
      (usuario) => normalizar(usuario.id) === chave || normalizar(usuario.nome) === chave,
    ) ?? null;
    if (!responsavel) {
      throw new ErroHttp(400, 'O responsável informado não existe.');
    }
  }

  const prazo = textoOpcional(dados.prazo, 'prazo');
  if (prazo !== null) validarPrazo(prazo);

  const criadorInformado = textoOpcional(dados.criadorId, 'criadorId');
  if (criadorInformado !== null && !usuarios.some((usuario) => usuario.id === criadorInformado)) {
    throw new ErroHttp(400, 'O criadorId informado não existe.');
  }

  // Status e datas são sempre definidos aqui, no servidor, ignorando o que veio na requisição.
  const dataAtual = hoje();
  return inserir({
    titulo,
    descricao,
    tipo: tiposAceitos[tipoNormalizado],
    prioridade: prioridadesAceitas[prioridadeNormalizada],
    status: 'aberta',
    projeto: projeto.nome,
    projetoId: projeto.id,
    responsavel: responsavel ? responsavel.nome : null,
    responsavelId: responsavel ? responsavel.id : null,
    criadorId: criadorInformado ?? CRIADOR_PADRAO,
    criacao: dataAtual,
    atualizacao: dataAtual,
    prazo,
  });
}
