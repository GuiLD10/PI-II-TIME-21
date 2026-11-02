// Autor: Guilherme Lange Dallora — acesso à mesma base usada pelo dashboard e pelas rotas.
// Os dados agora vêm do MySQL (tabela demandas), e não mais da memória.
import { consultar } from '../database/conexao';
import { Demanda, NovaDemanda, StatusDemanda } from '../types/demanda';

// SELECT usado por todas as consultas de demanda.
// - JOIN com projetos traz o nome do projeto.
// - LEFT JOIN com usuarios traz o nome do responsável (LEFT porque ele pode ser nulo).
// - "AS" renomeia as colunas do banco para os nomes usados pela API e pelas telas.
const SELECT_DEMANDAS = `
  SELECT d.id, d.titulo, d.descricao, d.tipo, d.prioridade, d.status,
         p.nome AS projeto, d.projeto_id AS projetoId,
         u.nome AS responsavel, d.responsavel_id AS responsavelId,
         d.criador_id AS criadorId,
         DATE_FORMAT(d.criado_em, '%Y-%m-%d') AS criacao,
         DATE_FORMAT(d.atualizado_em, '%Y-%m-%d') AS atualizacao,
         d.prazo
  FROM demandas d
  JOIN projetos p ON p.id = d.projeto_id
  LEFT JOIN usuarios u ON u.id = d.responsavel_id`;

export async function listarTodas(): Promise<Demanda[]> {
  return consultar<Demanda[]>(SELECT_DEMANDAS);
}

export async function buscarPorId(id: string): Promise<Demanda | undefined> {
  const linhas = await consultar<Demanda[]>(SELECT_DEMANDAS + ' WHERE d.id = ?', [id]);
  return linhas[0]; // undefined quando não encontra
}

// Mateus Giroto Mergulhão — inclusão de novas demandas (POST /demandas).
// Agora grava no MySQL. Status, criado_em e atualizado_em
// não são enviados: o banco preenche sozinho com os valores padrão (DEFAULT).
export async function inserir(dados: NovaDemanda): Promise<Demanda> {
  // Próximo ID: pega o maior número já usado (DEM-0238 → 238) e soma 1.
  const [{ maior }] = await consultar<{ maior: number | null }[]>(
    'SELECT MAX(CAST(SUBSTRING(id, 5) AS UNSIGNED)) AS maior FROM demandas',
  );
  const id = 'DEM-' + String((maior ?? 0) + 1).padStart(4, '0');

  await consultar(
    `INSERT INTO demandas (id, titulo, descricao, tipo, prioridade, projeto_id, responsavel_id, criador_id, prazo)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, dados.titulo, dados.descricao, dados.tipo, dados.prioridade,
      dados.projetoId, dados.responsavelId, dados.criadorId, dados.prazo],
  );

  // Lê de volta do banco para devolver a demanda completa, já com as datas.
  return (await buscarPorId(id))!;
}

// Edição (PUT /demandas/:id). O projeto e o status não mudam aqui.
// A coluna atualizado_em é atualizada sozinha pelo MySQL (ON UPDATE CURRENT_TIMESTAMP).
export async function atualizar(id: string, dados: Omit<NovaDemanda, 'projetoId' | 'criadorId'>): Promise<void> {
  await consultar(
    `UPDATE demandas SET titulo = ?, descricao = ?, tipo = ?, prioridade = ?, responsavel_id = ?, prazo = ?
     WHERE id = ?`,
    [dados.titulo, dados.descricao, dados.tipo, dados.prioridade, dados.responsavelId, dados.prazo, id],
  );
}

// Mudança de status (PATCH /demandas/:id/status). Cancelar também passa por aqui.
// Não existe DELETE: cancelar é só mudar o status para "cancelada".
export async function atualizarStatus(id: string, status: StatusDemanda): Promise<void> {
  await consultar('UPDATE demandas SET status = ? WHERE id = ?', [status, id]);
}
