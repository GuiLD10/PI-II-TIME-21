// Autor: Guilherme Lange Dallora — entidades dos dados de teste compartilhados.
export interface Usuario {
  id: string;
  nome: string;
  // Bruno Arias Alves Cruz — o e-mail identifica o usuário na rota de login.
  email: string;
  perfil: 'Administrador' | 'Líder de Projeto' | 'Membro da Equipe';
  projetoIds: string[];
}

export interface Projeto {
  id: string;
  nome: string;
  descricao: string;
  liderId: string;
}

export interface Comentario {
  id: string;
  demandaId: string;
  usuarioId: string;
  texto: string;
  criadoEm: string;
}
