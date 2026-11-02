/**
 * Autor: Bruno Arias Alves Cruz
 * Consultas SQL da tabela historico. Só existe INSERT e SELECT: o histórico nunca é apagado.
 */
import { consultar } from '../database/conexao';

export interface ItemHistorico {
  id: number;
  usuario: string;          // nome de quem alterou
  campo: string;            // status, responsavel, prioridade ou prazo
  valorAnterior: string | null;
  valorNovo: string | null;
  alteradoEm: string;       // 2026-08-25T14:00:00
}

// Grava uma alteração. A data e a hora são preenchidas pelo banco.
export async function registrar(
  demandaId: string, usuarioId: string, campo: string,
  valorAnterior: string | null, valorNovo: string | null,
): Promise<void> {
  await consultar(
    'INSERT INTO historico (demanda_id, usuario_id, campo, valor_anterior, valor_novo) VALUES (?, ?, ?, ?, ?)',
    [demandaId, usuarioId, campo, valorAnterior, valorNovo],
  );
}

// Histórico de uma demanda, do mais antigo para o mais novo, com o nome de quem alterou.
export async function listarPorDemanda(demandaId: string): Promise<ItemHistorico[]> {
  return consultar<ItemHistorico[]>(
    `SELECT h.id, u.nome AS usuario, h.campo,
            h.valor_anterior AS valorAnterior, h.valor_novo AS valorNovo,
            DATE_FORMAT(h.alterado_em, '%Y-%m-%dT%H:%i:%s') AS alteradoEm
     FROM historico h
     JOIN usuarios u ON u.id = h.usuario_id
     WHERE h.demanda_id = ?
     ORDER BY h.alterado_em, h.id`,
    [demandaId],
  );
}
