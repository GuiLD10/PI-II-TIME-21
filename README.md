# Sistema de Acompanhamento de Demandas de Desenvolvimento

## Projeto Integrador II

Repositório destinado ao desenvolvimento do projeto acadêmico da disciplina Projeto Integrador II do curso de Engenharia de Software da Pontifícia Universidade Católica de Campinas (PUC-Campinas).

## Equipe

- Bruno Arias Alves Cruz 
- Guilherme Lange Dallora
- Marcelo França Michelino de Oliveira
- Mateus Giroto Mergulhão

## Curso

Engenharia de Software

## Componente Curricular

Projeto Integrador II

## Semestre/Ano

2º Semestre de 2026

## Professora Orientadora

Profa. Dra. Renata Arantes

## Sobre o projeto

O projeto consiste no desenvolvimento de um Sistema de Acompanhamento de Demandas de Desenvolvimento, destinado à organização e acompanhamento de tarefas, defeitos (bugs), melhorias e atividades de documentação relacionadas a projetos de software.

## Tecnologias previstas

- HTML5
- CSS3
- JavaScript
- Bootstrap
- Node.js
- TypeScript
- Express
- MySQL ou Oracle
- Git
- GitHub
- GitHub Projects

O backend usa **Node.js 24 LTS**, TypeScript e Express. A versão está indicada em
`.nvmrc` e em `backend/package.json`. Instale a versão 24.x pelo
[site oficial do Node.js](https://nodejs.org/en/download/) ou use `nvm install 24`
e `nvm use 24`, caso já tenha um gerenciador de versões.

### Instalação e execução

Na raiz do repositório:

```bash
cd backend
npm ci
npm run dev
```

No PowerShell, se houver bloqueio do arquivo `npm.ps1`, use `npm.cmd` no lugar
de `npm`, por exemplo: `npm.cmd run dev` e `npm.cmd test`.

O arquivo `.env` é opcional por enquanto: sem ele, o servidor usa a porta `3000`.
Para personalizar a porta e o ambiente, copie `backend/.env.example` para
`backend/.env`. No PowerShell, dentro de `backend`:

```powershell
Copy-Item .env.example .env
```

Para compilar e executar o JavaScript gerado:

```bash
npm run build
npm start
```

### Login e usuários — Reunião 4

Responsável: Bruno Arias Alves Cruz.

Os dados ficam em memória. A rota recebe e-mail e senha, confere as contas de
teste e retorna o usuário com seu perfil. As senhas fictícias ficam separadas
dos dados públicos e não são devolvidas pela API.

| Método | Rota | Resultado |
|---|---|---|
| GET | `/usuarios` | `200` com `{ dados: [...], total: 4 }`, sem senhas |
| POST | `/login` | `200` com `{ dados: usuario }`, incluindo o perfil e sem senha |

As mesmas rotas também atendem em `/api/usuarios` e `/api/login`.
O login retorna `400` para campos ausentes, vazios, tipos incorretos ou e-mail
malformado; retorna `401` para conta inexistente ou senha incorreta.

Contas fictícias para demonstração; a senha de todas é `123456`:

| E-mail | Perfil |
|---|---|
| `teste@gmail.com` | Membro da Equipe |
| `guilherme@demandtrack.com` | Administrador |
| `mateus@demandtrack.com` | Líder de Projeto |
| `marcelo@demandtrack.com` | Membro da Equipe |

Exemplo de corpo JSON para `POST /login`:

```json
{
  "email": "teste@gmail.com",
  "senha": "123456"
}
```

Com o servidor em execução, abra `http://localhost:3000/frontend/pages/login.html`
para testar a tela. Ela chama `POST /login` e só abre a listagem quando a API
aceita as credenciais. Em caso de erro, apresenta a mensagem e permite tentar
novamente. `GET /usuarios` pode ser aberto diretamente no navegador; não é
necessário listar os usuários dentro do formulário de login.

Os cenários de demonstração estão em `backend/requisicoes/login.http`.
Para compilar e executar os testes HTTP de sucesso e erro, dentro de `backend`:

```bash
npm test
```

Esta é a conferência inicial de credenciais exigida nesta etapa: não cria sessão,
token ou bloqueio das outras rotas. O campo “Lembrar de mim” e o envio de e-mails
de recuperação continuam pendentes. A comparação direta das senhas fictícias é
apenas para os testes em memória; não deve ser usada com senhas reais.
