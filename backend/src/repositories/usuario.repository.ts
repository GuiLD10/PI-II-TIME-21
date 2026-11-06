/**
 * Autor: Bruno Arias Alves Cruz
 * Consultas SQL da tabela usuarios. A coluna senha_hash nunca sai daqui.
 */
import { consultar } from '../database/conexao';
import { Perfil, Usuario } from '../types/dados';

// Cada subconsulta (SELECT dentro do SELECT) junta numa linha só uma lista de projetos:
// - projetos: onde o usuário está na equipe (só vínculos ativos);
// - liderados: onde ele é o líder (coluna lider_id da tabela projetos).
// GROUP_CONCAT devolve algo como "demandtrack-api,demandtrack-web".
const SELECT_USUARIOS = `
  SELECT u.id, u.nome, u.email, u.perfil,
         (SELECT GROUP_CONCAT(up.projeto_id ORDER BY up.projeto_id)
            FROM usuario_projeto up
           WHERE up.usuario_id = u.id AND up.ativo = TRUE) AS projetos,
         (SELECT GROUP_CONCAT(p.id ORDER BY p.id)
            FROM projetos p
           WHERE p.lider_id = u.id) AS liderados
  FROM usuarios u`;

// Linha como vem do banco: as listas chegam como texto separado por vírgulas.
type LinhaUsuario = Omit<Usuario, 'projetoIds' | 'liderDe'> & { projetos: string | null; liderados: string | null };

// Transforma a linha do banco no formato usado pela API (as listas viram arrays).
function paraUsuario(linha: LinhaUsuario): Usuario {
  return {
    id: linha.id,
    nome: linha.nome,
    email: linha.email,
    perfil: linha.perfil,
    projetoIds: linha.projetos ? linha.projetos.split(',') : [],
    liderDe: linha.liderados ? linha.liderados.split(',') : [],
  };
}

export async function listarUsuarios(): Promise<Usuario[]> {
  const linhas = await consultar<LinhaUsuario[]>(SELECT_USUARIOS + ' ORDER BY u.id');
  return linhas.map(paraUsuario);
}

// Usado pelo middleware de autenticação para saber quem está logado.
export async function buscarPorId(id: string): Promise<Usuario | undefined> {
  const linhas = await consultar<LinhaUsuario[]>(SELECT_USUARIOS + ' WHERE u.id = ?', [id]);
  return linhas.length > 0 ? paraUsuario(linhas[0]) : undefined;
}

// Login: procura o usuário com este e-mail E esta senha.
// SHA2(?, 256) calcula no MySQL o hash da senha digitada e compara com o hash gravado.
export async function buscarPorEmailESenha(email: string, senha: string): Promise<Usuario | undefined> {
  const linhas = await consultar<LinhaUsuario[]>(
    SELECT_USUARIOS + ' WHERE u.email = ? AND u.senha_hash = SHA2(?, 256)',
    [email, senha],
  );
  return linhas.length > 0 ? paraUsuario(linhas[0]) : undefined;
}

// Cadastro de usuário (só o Administrador chega aqui). Devolve o usuário gravado.
export async function inserirUsuario(nome: string, email: string, senha: string, perfil: Perfil): Promise<Usuario> {
  // Próximo ID: pega o maior número já usado (USR-005 → 5) e soma 1.
  const [{ maior }] = await consultar<{ maior: number | null }[]>(
    'SELECT MAX(CAST(SUBSTRING(id, 5) AS UNSIGNED)) AS maior FROM usuarios',
  );
  const id = 'USR-' + String((maior ?? 0) + 1).padStart(3, '0');
  // A senha vai pura no parâmetro, mas o MySQL grava só o hash (SHA2).
  await consultar(
    'INSERT INTO usuarios (id, nome, email, senha_hash, perfil) VALUES (?, ?, ?, SHA2(?, 256), ?)',
    [id, nome, email, senha, perfil],
  );
  return (await buscarPorId(id)) as Usuario;
}

// Troca o perfil (Administrador, Líder de Projeto ou Membro da Equipe) de um usuário.
export async function alterarPerfil(id: string, perfil: Perfil): Promise<void> {
  await consultar('UPDATE usuarios SET perfil = ? WHERE id = ?', [perfil, id]);
}
