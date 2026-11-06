/**
 * Autor: Bruno Arias Alves Cruz
 * Consultas SQL das tabelas projetos e usuario_projeto (equipe de cada projeto).
 */
import { consultar } from '../database/conexao';
import { Projeto } from '../types/dados';

// lider_id AS liderId: renomeia a coluna para o nome usado pela API.
// equipe: ids de quem está na equipe (vínculos ativos), juntos num texto só.
const SELECT_PROJETOS = `
  SELECT p.id, p.nome, p.descricao, p.lider_id AS liderId,
         (SELECT GROUP_CONCAT(up.usuario_id ORDER BY up.usuario_id)
            FROM usuario_projeto up
           WHERE up.projeto_id = p.id AND up.ativo = TRUE) AS equipe
  FROM projetos p`;

type LinhaProjeto = Omit<Projeto, 'equipeIds'> & { equipe: string | null };

function paraProjeto(linha: LinhaProjeto): Projeto {
  return {
    id: linha.id,
    nome: linha.nome,
    descricao: linha.descricao,
    liderId: linha.liderId,
    equipeIds: linha.equipe ? linha.equipe.split(',') : [],
  };
}

export async function listarProjetos(): Promise<Projeto[]> {
  const linhas = await consultar<LinhaProjeto[]>(SELECT_PROJETOS + ' ORDER BY p.nome');
  return linhas.map(paraProjeto);
}

export async function buscarProjeto(id: string): Promise<Projeto | undefined> {
  const linhas = await consultar<LinhaProjeto[]>(SELECT_PROJETOS + ' WHERE p.id = ?', [id]);
  return linhas.length > 0 ? paraProjeto(linhas[0]) : undefined;
}

export async function inserirProjeto(id: string, nome: string, descricao: string, liderId: string): Promise<void> {
  await consultar(
    'INSERT INTO projetos (id, nome, descricao, lider_id) VALUES (?, ?, ?, ?)',
    [id, nome, descricao, liderId],
  );
}

export async function atualizarProjeto(id: string, nome: string, descricao: string, liderId: string): Promise<void> {
  await consultar(
    'UPDATE projetos SET nome = ?, descricao = ?, lider_id = ? WHERE id = ?',
    [nome, descricao, liderId, id],
  );
}

// Coloca o usuário na equipe. Se ele já esteve no projeto e saiu,
// a linha já existe: ON DUPLICATE KEY UPDATE só reativa o vínculo.
export async function vincularUsuario(usuarioId: string, projetoId: string): Promise<void> {
  await consultar(
    'INSERT INTO usuario_projeto (usuario_id, projeto_id, ativo) VALUES (?, ?, TRUE) ' +
    'ON DUPLICATE KEY UPDATE ativo = TRUE',
    [usuarioId, projetoId],
  );
}

// Tira o usuário da equipe sem apagar a linha (exclusão lógica).
export async function desvincularUsuario(usuarioId: string, projetoId: string): Promise<void> {
  await consultar(
    'UPDATE usuario_projeto SET ativo = FALSE WHERE usuario_id = ? AND projeto_id = ?',
    [usuarioId, projetoId],
  );
}
