/**
 * Autor: Mateus Giroto Mergulhão
 * Regras do cadastro (POST /demandas) e da edição (PUT /demandas/:id): validação no servidor.
 */
// Projetos e usuários agora vêm do MySQL.
import { listarProjetos } from '../repositories/projeto.repository';
import { listarUsuarios } from '../repositories/usuario.repository';
import { atualizar, inserir } from '../repositories/demanda.repository';
import { registrar } from '../repositories/historico.repository';
import { Usuario } from '../types/dados';
import { Demanda, PrioridadeDemanda, TipoDemanda } from '../types/demanda';
import { ErroHttp } from '../utils/erro-http';
import { normalizar, obterDemanda } from './demanda.service';
import { impedirFeriado } from './feriado.service';
import { podeGerenciar, podeVerProjeto } from '../utils/permissoes';

// As chaves não têm acento nem maiúsculas: "Documentação" e "documentacao" chegam ao mesmo valor.
const tiposAceitos: Record<string, TipoDemanda> = {
  tarefa: 'tarefa', defeito: 'defeito', melhoria: 'melhoria', documentacao: 'documentacao',
};
const prioridadesAceitas: Record<string, PrioridadeDemanda> = {
  critica: 'critica', alta: 'alta', media: 'media', baixa: 'baixa',
};

const LIMITE_TITULO = 150;
const LIMITE_DESCRICAO = 2000;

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

// Valida os campos que o cadastro e a edição têm em comum.
// O servidor valida tudo, pois a requisição pode vir de qualquer cliente e não só das telas.
// Campos como status, criacao, atualizacao e id podem vir no corpo, mas são ignorados de propósito.
function validarCampos(corpo: unknown, usuarios: Usuario[]) {
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
    throw new ErroHttp(400, 'Envie um objeto JSON com os dados da demanda.');
  }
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

  // O responsável é opcional; quando informado, precisa ser um usuário existente (por id ou nome).
  // Se ele é da equipe do projeto é conferido depois, em exigirResponsavelDaEquipe.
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

  return {
    titulo,
    descricao,
    tipo: tiposAceitos[tipoNormalizado],
    prioridade: prioridadesAceitas[prioridadeNormalizada],
    responsavel,
    prazo,
  };
}

// O responsável precisa conseguir ver o projeto da demanda; senão ficaria com uma demanda
// que não pode abrir nem mover (item 2.1.3). Líder e Membro precisam estar na equipe do projeto;
// o Administrador vê todos os projetos, então pode ser responsável em qualquer um.
function exigirResponsavelDaEquipe(responsavel: Usuario | null, projetoId: string): void {
  if (responsavel && !podeVerProjeto(responsavel, projetoId)) {
    throw new ErroHttp(400, 'O responsável precisa fazer parte da equipe do projeto da demanda.');
  }
}

// POST /demandas — quem cria é o usuário logado.
export async function criarDemanda(corpo: unknown, usuario: Usuario): Promise<Demanda> {
  const usuarios = await listarUsuarios();
  const campos = validarCampos(corpo, usuarios);

  // O projeto pode ser informado pelo id (demandtrack-web) ou pelo nome (DemandTrack Web).
  const projetos = await listarProjetos();
  const projetoInformado = normalizar(textoObrigatorio(
    (corpo as Record<string, unknown>).projeto, 100, 'Informe o projeto.', 'Projeto inválido.',
  ));
  const projeto = projetos.find(
    (item) => normalizar(item.id) === projetoInformado || normalizar(item.nome) === projetoInformado,
  );
  if (!projeto) {
    throw new ErroHttp(400, 'O projeto informado não existe.');
  }

  // Só Administrador ou o Líder do projeto podem criar demandas.
  if (!podeGerenciar(usuario, projeto.id)) {
    throw new ErroHttp(403, 'Seu perfil não pode cadastrar demandas neste projeto.');
  }
  exigirResponsavelDaEquipe(campos.responsavel, projeto.id);

  // O prazo não pode cair em feriado nacional (consulta a API externa).
  if (campos.prazo !== null) await impedirFeriado(campos.prazo);

  // Status ("aberta") e datas de criação e atualização não são enviados:
  // o próprio MySQL preenche com os valores padrão (DEFAULT) da tabela demandas.
  return inserir({
    titulo: campos.titulo,
    descricao: campos.descricao,
    tipo: campos.tipo,
    prioridade: campos.prioridade,
    projetoId: projeto.id,
    responsavelId: campos.responsavel ? campos.responsavel.id : null,
    criadorId: usuario.id,
    prazo: campos.prazo,
  });
}

// PUT /demandas/:id — edita os dados e registra no histórico o que mudou.
// O projeto não pode ser trocado, e o status muda por outra rota (PATCH /demandas/:id/status).
export async function editarDemanda(id: string, corpo: unknown, usuario: Usuario): Promise<Demanda> {
  const atual = await obterDemanda(id, usuario);

  if (!podeGerenciar(usuario, atual.projetoId)) {
    throw new ErroHttp(403, 'Seu perfil não pode editar esta demanda.');
  }
  if (atual.status === 'concluida' || atual.status === 'cancelada') {
    throw new ErroHttp(400, 'Demandas concluídas ou canceladas não podem ser editadas.');
  }

  const usuarios = await listarUsuarios();
  const campos = validarCampos(corpo, usuarios);
  exigirResponsavelDaEquipe(campos.responsavel, atual.projetoId);

  // Só consulta a API de feriados se o prazo mudou.
  if (campos.prazo !== null && campos.prazo !== atual.prazo) await impedirFeriado(campos.prazo);

  const responsavelId = campos.responsavel ? campos.responsavel.id : null;
  await atualizar(id, {
    titulo: campos.titulo,
    descricao: campos.descricao,
    tipo: campos.tipo,
    prioridade: campos.prioridade,
    responsavelId,
    prazo: campos.prazo,
  });

  // Histórico: grava cada campo relevante que mudou (item 2.2.7 do escopo).
  if (campos.prioridade !== atual.prioridade) {
    await registrar(id, usuario.id, 'prioridade', atual.prioridade, campos.prioridade);
  }
  if (responsavelId !== atual.responsavelId) {
    await registrar(id, usuario.id, 'responsavel', atual.responsavel, campos.responsavel ? campos.responsavel.nome : null);
  }
  if (campos.prazo !== atual.prazo) {
    await registrar(id, usuario.id, 'prazo', atual.prazo, campos.prazo);
  }

  return obterDemanda(id, usuario);
}
