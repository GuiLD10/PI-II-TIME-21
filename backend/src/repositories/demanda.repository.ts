// Autor: Guilherme Lange Dallora — acesso à mesma base usada pelo dashboard e pelas rotas.
import { demandas } from "../data/dados-teste";
import { Demanda } from "../types/demanda";

export function listarTodas(): Demanda[] {
  return demandas.map((demanda) => ({ ...demanda }));
}

export function buscarPorId(id: string): Demanda | undefined {
  return listarTodas().find((demanda) => demanda.id === id);
}
