/**
 * Autor: Bruno Arias Alves Cruz
 * Conexão da API com o banco MySQL.
 *
 * Usamos um "pool": um conjunto de conexões abertas que a API reaproveita,
 * em vez de abrir e fechar uma conexão a cada requisição.
 * Os dados de acesso vêm do arquivo .env (veja .env.example).
 */
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

// Lê o .env aqui também, para a conexão funcionar mesmo nos testes.
dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'demandtrack',
  charset: 'utf8mb4',   // aceita acentos
  dateStrings: true,    // devolve datas como texto ('2026-08-25'), sem conversão de fuso
});

/**
 * Executa um comando SQL e devolve o resultado.
 * Os valores vão separados no array `parametros` e entram no lugar de cada "?".
 * Assim o próprio MySQL trata os valores, o que evita SQL Injection.
 *
 * Exemplo: consultar('SELECT * FROM usuarios WHERE id = ?', ['USR-001'])
 */
export async function consultar<T = any>(sql: string, parametros: unknown[] = []): Promise<T> {
  const [resultado] = await pool.query(sql, parametros);
  return resultado as T;
}

// Fecha as conexões (usado ao final dos testes automáticos).
export async function encerrarConexao(): Promise<void> {
  await pool.end();
}
