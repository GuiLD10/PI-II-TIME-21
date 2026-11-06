/**
 * Autor: Mateus Giroto Mergulhão
 * Consulta dos projetos pré-cadastrados.
 * Bruno Arias Alves Cruz — cadastro e edição de projetos (Administrador) e montagem da equipe
 * (Administrador ou o Líder do projeto).
 */
// Os projetos vêm do MySQL (projeto.repository).
import {
  atualizarProjeto, buscarProjeto, desvincularUsuario, inserirProjeto,
  listarProjetos as listarDoBanco, vincularUsuario,
} from '../repositories/projeto.repository';
import { listarUsuarios } from '../repositories/usuario.repository';
import { Projeto, Usuario } from '../types/dados';
import { ErroHttp } from '../utils/erro-http';
import { ehAdministrador, podeGerenciar, podeVerProjeto } from '../utils/permissoes';

// Administrador vê todos; Líder e Membro só os projetos aos quais estão vinculados.
export async function listarProjetos(usuario: Usuario): Promise<Projeto[]> {
  const projetos = await listarDoBanco();
  return projetos.filter((projeto) => podeVerProjeto(usuario, projeto.id));
}

// ---------------------------------------------------------------------
// Bruno Arias Alves Cruz — daqui para baixo: administração de projetos.
// ---------------------------------------------------------------------

// Transforma o nome em id: "Portal do Aluno 2" → "portal-do-aluno-2".
// normalize('NFD') separa o acento da letra, e o replace remove os acentos.
function gerarId(nome: string): string {
  return nome.normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);
}

// Confere nome, descrição e líder enviados no corpo da requisição.
async function validarProjeto(corpo: unknown): Promise<{ nome: string; descricao: string; liderId: string }> {
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
    throw new ErroHttp(400, 'Envie um objeto JSON com nome, descrição e líder.');
  }
  const { nome, descricao, liderId } = corpo as Record<string, unknown>;
  if (typeof nome !== 'string' || nome.trim().length < 3) {
    throw new ErroHttp(400, 'Informe o nome do projeto (mínimo de 3 caracteres).');
  }
  if (nome.trim().length > 100) throw new ErroHttp(400, 'O nome pode ter no máximo 100 caracteres.');
  if (typeof descricao !== 'string' || descricao.trim() === '') {
    throw new ErroHttp(400, 'Informe a descrição do projeto.');
  }
  if (descricao.trim().length > 500) throw new ErroHttp(400, 'A descrição pode ter no máximo 500 caracteres.');

  // O líder precisa existir e ter o perfil "Líder de Projeto".
  const lider = (await listarUsuarios()).find((usuario) => usuario.id === liderId);
  if (!lider) throw new ErroHttp(400, 'Escolha o líder do projeto.');
  if (lider.perfil !== 'Líder de Projeto') {
    throw new ErroHttp(400, lider.nome + ' não tem o perfil Líder de Projeto.');
  }
  return { nome: nome.trim(), descricao: descricao.trim(), liderId: lider.id };
}

// POST /projetos — só o Administrador cria projetos e já escolhe o líder.
export async function criarProjeto(corpo: unknown, usuario: Usuario): Promise<Projeto> {
  if (!ehAdministrador(usuario)) throw new ErroHttp(403, 'Só o Administrador pode criar projetos.');
  const dados = await validarProjeto(corpo);

  const id = gerarId(dados.nome);
  if (id === '') throw new ErroHttp(400, 'O nome do projeto precisa ter letras ou números.');
  if (await buscarProjeto(id)) throw new ErroHttp(409, 'Já existe um projeto com esse nome.');

  await inserirProjeto(id, dados.nome, dados.descricao, dados.liderId);
  // O líder entra na equipe do projeto automaticamente.
  await vincularUsuario(dados.liderId, id);
  return (await buscarProjeto(id)) as Projeto;
}

// PUT /projetos/:id — só o Administrador edita o projeto e troca o líder.
export async function editarProjeto(id: string, corpo: unknown, usuario: Usuario): Promise<Projeto> {
  if (!ehAdministrador(usuario)) throw new ErroHttp(403, 'Só o Administrador pode editar projetos.');
  if (!(await buscarProjeto(id))) throw new ErroHttp(404, 'Projeto não encontrado.');
  const dados = await validarProjeto(corpo);

  await atualizarProjeto(id, dados.nome, dados.descricao, dados.liderId);
  // O novo líder entra na equipe (o antigo continua na equipe, como participante).
  await vincularUsuario(dados.liderId, id);
  return (await buscarProjeto(id)) as Projeto;
}

// PUT /projetos/:id/equipe — recebe a lista completa de quem deve ficar na equipe.
// Administrador em qualquer projeto; Líder só no projeto que ele lidera.
export async function definirEquipe(id: string, corpo: unknown, usuario: Usuario): Promise<Projeto> {
  const projeto = await buscarProjeto(id);
  if (!projeto) throw new ErroHttp(404, 'Projeto não encontrado.');
  if (!podeGerenciar(usuario, id)) {
    throw new ErroHttp(403, 'Só o Administrador ou o líder deste projeto podem montar a equipe.');
  }

  const usuarioIds = (corpo as Record<string, unknown> | null)?.usuarioIds;
  if (!Array.isArray(usuarioIds) || !usuarioIds.every((item) => typeof item === 'string')) {
    throw new ErroHttp(400, 'Envie usuarioIds com a lista de ids da equipe.');
  }

  const usuarios = await listarUsuarios();
  for (const usuarioId of usuarioIds) {
    if (!usuarios.some((item) => item.id === usuarioId)) {
      throw new ErroHttp(400, 'O usuário ' + usuarioId + ' não existe.');
    }
  }
  // O líder não pode sair da equipe do próprio projeto.
  if (!usuarioIds.includes(projeto.liderId)) {
    throw new ErroHttp(400, 'O líder não pode sair da equipe. Troque o líder do projeto antes.');
  }

  // Entra quem está na lista nova e não estava; sai quem estava e não está mais.
  for (const usuarioId of usuarioIds) {
    if (!projeto.equipeIds.includes(usuarioId)) await vincularUsuario(usuarioId, id);
  }
  for (const usuarioId of projeto.equipeIds) {
    if (!usuarioIds.includes(usuarioId)) await desvincularUsuario(usuarioId, id);
  }
  return (await buscarProjeto(id)) as Projeto;
}
