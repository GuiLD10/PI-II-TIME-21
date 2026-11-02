/**
 * Autor: Bruno Arias Alves Cruz
 * Consulta a API externa BrasilAPI para saber se uma data é feriado nacional (item 2.2.5).
 * Endereço: https://brasilapi.com.br/api/feriados/v1/{ano}
 * Resposta: [{ "date": "2026-12-25", "name": "Natal", "type": "national" }, ...]
 */
import { ErroHttp } from '../utils/erro-http';

interface Feriado {
  date: string; // AAAA-MM-DD
  name: string;
}

// Guarda os feriados de cada ano já consultado, para não chamar a API toda vez.
const feriadosPorAno: Record<string, Feriado[]> = {};

async function buscarFeriados(ano: string): Promise<Feriado[]> {
  if (feriadosPorAno[ano]) return feriadosPorAno[ano];
  try {
    const resposta = await fetch('https://brasilapi.com.br/api/feriados/v1/' + ano);
    if (!resposta.ok) throw new Error('Status ' + resposta.status);
    feriadosPorAno[ano] = (await resposta.json()) as Feriado[];
    return feriadosPorAno[ano];
  } catch {
    // Sem a API não dá para garantir a regra, então o prazo não é salvo.
    throw new ErroHttp(503, 'Não foi possível consultar a API de feriados. Tente novamente.');
  }
}

// Lança erro 400 se a data (AAAA-MM-DD) for feriado nacional.
export async function impedirFeriado(data: string): Promise<void> {
  const feriados = await buscarFeriados(data.slice(0, 4));
  const feriado = feriados.find((item) => item.date === data);
  if (feriado) {
    throw new ErroHttp(400, 'O prazo cai em um feriado nacional (' + feriado.name + '). Escolha outra data.');
  }
}
