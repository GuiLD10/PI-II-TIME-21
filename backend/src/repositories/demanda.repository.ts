// Autor: Guilherme Lange Dallora — acesso à mesma base usada pelo dashboard e pelas rotas.
import { demandas } from "../data/dados-teste";
import { Demanda } from "../types/demanda";

export function listarTodas(): Demanda[] {
  return demandas.map((demanda) => ({ ...demanda }));
}

export function buscarPorId(id: string): Demanda | undefined {
  return listarTodas().find((demanda) => demanda.id === id);
}

// Mateus Giroto Mergulhão — inclusão de novas demandas na base em memória (POST /demandas).
// O ID é gerado aqui, a partir do maior número já existente, para nunca repetir um ID.
// Quando o banco de dados for integrado, só esta função precisa mudar.
export function inserir(dados: Omit<Demanda, 'id'>): Demanda {
  const maiorNumero = demandas.reduce(
    (maior, demanda) => Math.max(maior, Number(demanda.id.replace('DEM-', '')) || 0),
    0,
  );
  const demanda: Demanda = { id: 'DEM-' + String(maiorNumero + 1).padStart(4, '0'), ...dados };
  demandas.push(demanda);
  return { ...demanda };
}