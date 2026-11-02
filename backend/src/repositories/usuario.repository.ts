/**
 * Autor: Bruno Arias Alves Cruz
 * Consultas SQL da tabela usuarios. A coluna senha_hash nunca sai daqui.
 */
import { consultar } from '../database/conexao';
import { Usuario } from '../types/dados';

// GROUP_CONCAT junta numa linha só os projetos do usuário: "demandtrack-api,demandtrack-web".
// LEFT JOIN mantém o usuário na lista mesmo que ele não tenha projeto.
const SELECT_USUARIOS = `
  SELECT u.id, u.nome, u.email, u.perfil,
         GROUP_CONCAT(up.projeto_id ORDER BY up.projeto_id) AS projetos
  FROM usuarios u
  LEFT JOIN usuario_projeto up ON up.usuario_id = u.id`;

// Linha como vem do banco: os projetos chegam como um texto separado por vírgulas.
type LinhaUsuario = Omit<Usuario, 'projetoIds'> & { projetos: string | null };

// Transforma a linha do banco no formato usado pela API (projetos viram um array).
function paraUsuario(linha: LinhaUsuario): Usuario {
  return {
    id: linha.id,
    nome: linha.nome,
    email: linha.email,
    perfil: linha.perfil,
    projetoIds: linha.projetos ? linha.projetos.split(',') : [],
  };
}

export async function listarUsuarios(): Promise<Usuario[]> {
  const linhas = await consultar<LinhaUsuario[]>(SELECT_USUARIOS + ' GROUP BY u.id ORDER BY u.id');
  return linhas.map(paraUsuario);
}

// Usado pelo middleware de autenticação para saber quem está logado.
export async function buscarPorId(id: string): Promise<Usuario | undefined> {
  const linhas = await consultar<LinhaUsuario[]>(SELECT_USUARIOS + ' WHERE u.id = ? GROUP BY u.id', [id]);
  return linhas.length > 0 ? paraUsuario(linhas[0]) : undefined;
}

// Login: procura o usuário com este e-mail E esta senha.
// SHA2(?, 256) calcula no MySQL o hash da senha digitada e compara com o hash gravado.
export async function buscarPorEmailESenha(email: string, senha: string): Promise<Usuario | undefined> {
  const linhas = await consultar<LinhaUsuario[]>(
    SELECT_USUARIOS + ' WHERE u.email = ? AND u.senha_hash = SHA2(?, 256) GROUP BY u.id',
    [email, senha],
  );
  return linhas.length > 0 ? paraUsuario(linhas[0]) : undefined;
}
