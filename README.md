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

### Cadastro de demandas e projetos — Reunião 4

Responsável: Mateus Giroto Mergulhão.

Os dados ficam em memória, na mesma base usada pelo dashboard e pela listagem:
uma demanda cadastrada aparece em `GET /demandas` e no dashboard até o servidor
ser reiniciado.

| Método | Rota | Resultado |
|---|---|---|
| GET | `/projetos` | `200` com `{ dados: [...], total: 2 }` |
| POST | `/demandas` | `201` com `{ dados: demanda }` ou `400` com `{ erro: "mensagem" }` |

As mesmas rotas também atendem em `/api/projetos` e `/api/demandas`.
Não existe rota `DELETE`: a exclusão física não é permitida e o cancelamento de
demandas será tratado em etapa posterior.

Campos do corpo JSON de `POST /demandas`:

| Campo | Obrigatório | Regra |
|---|---|---|
| `titulo` | Sim | Texto não vazio, até 150 caracteres |
| `descricao` | Sim | Texto não vazio, até 2000 caracteres |
| `tipo` | Sim | `Tarefa`, `Defeito`, `Melhoria` ou `Documentação` |
| `prioridade` | Sim | `Crítica`, `Alta`, `Média` ou `Baixa` |
| `projeto` | Sim | Projeto existente, pelo id (`demandtrack-web`) ou pelo nome (`DemandTrack Web`) |
| `responsavel` | Não | Pode ficar ausente ou em branco; se informado, deve ser um usuário existente (id ou nome) |
| `prazo` | Não | Formato `AAAA-MM-DD`, com data existente |
| `criadorId` | Não | Se informado, deve ser um usuário existente; sem login, o padrão é `USR-002` |

Tipo e prioridade aceitam maiúsculas e minúsculas e com ou sem acento
(`Documentação` e `documentacao` são equivalentes).

O servidor define sozinho o `id` (próximo número livre, como `DEM-0234`), o
`status` (sempre `aberta`), a data de criação e a data da última atualização
(a data de hoje, no fuso de São Paulo). Se `id`, `status`, `criacao` ou
`atualizacao` forem enviados na requisição, são ignorados.

Exemplo de corpo JSON para `POST /demandas`:

```json
{
  "titulo": "Criar tela de relatórios",
  "descricao": "Tela com resumo mensal das demandas.",
  "tipo": "Tarefa",
  "prioridade": "Alta",
  "projeto": "demandtrack-web",
  "responsavel": "Marcelo",
  "prazo": "2026-12-15"
}
```

Exemplo de erro (`400`) para um tipo inválido:

```json
{ "erro": "Tipo inválido. Use Tarefa, Defeito, Melhoria ou Documentação." }
```

Os cenários de demonstração, válidos e de erro, estão em
`backend/requisicoes/cadastro-demanda.http`. Os testes automáticos estão em
`backend/tests/demandas-cadastro.test.cjs` e rodam com `npm test`, dentro de `backend`.

Nesta etapa a tela de cadastro ainda não chama a API, e a edição de demandas
fica para as próximas etapas.
### Dashboard

Responsável: Marcelo França Michelino de Oliveira.

`GET /api/dashboard` devolve os dados da tela `frontend/pages/dashboard.html`,
calculados a partir da mesma base em memória da listagem e do cadastro. Os
prazos são comparados com a data de hoje no fuso de São Paulo.

| Campo | Conteúdo |
|---|---|
| `hoje` | Data usada nos cálculos de prazo (`AAAA-MM-DD`) |
| `resumo` | Total, em aberto, em andamento, em revisão, concluídas, críticas em aberto, atrasadas e que vencem nos próximos 7 dias |
| `atencao` | Demandas atrasadas (de qualquer prioridade) primeiro; depois as críticas e altas em dia |
| `proximosPrazos` | As 5 demandas em aberto com os prazos mais próximos que ainda não venceram |
| `porResponsavel` | Demandas em aberto de cada pessoa e quantas estão atrasadas; "sem responsável" por último |
| `porProjeto` | Em aberto, atrasadas, concluídas e percentual concluído de cada projeto (sem contar as canceladas) |
| `porStatus` / `porTipo` | Quantidade e percentual de cada status e de cada tipo (inclusive os que estão zerados) |

Cada bloco também tem a sua própria rota, que devolve `hoje` e o campo pedido:

| Rota | Campo devolvido |
|---|---|
| `GET /api/dashboard/resumo` | `resumo` |
| `GET /api/dashboard/status` | `porStatus` |
| `GET /api/dashboard/tipos` | `porTipo` |
| `GET /api/dashboard/responsaveis` | `porResponsavel` |
| `GET /api/dashboard/projetos` | `porProjeto` |
| `GET /api/dashboard/prazos` | `proximosPrazos` |
| `GET /api/dashboard/atencao` | `atencao` |

Os exemplos para testar no VS Code (extensão REST Client) estão em
`backend/requisicoes/dashboard.http`.

Demandas em aberto são as que não foram concluídas nem canceladas, e atrasadas
são as em aberto com prazo antes de hoje. Em `atencao` e `proximosPrazos`, cada
demanda traz `diasParaPrazo` (negativo quando atrasada, `0` quando vence hoje e
`null` quando não tem prazo).

Na tela, as barras de responsável, status e tipo e os projetos abrem a listagem de
demandas já filtrada (por exemplo, `demandas.html?status=revisao`) e a busca do
topo, ao apertar Enter, abre a listagem com o termo pesquisado. A tela usa as
funções compartilhadas de `frontend/js/api.js`.

Os testes automáticos estão em `backend/tests/dashboard.test.cjs` e rodam com
`npm test`, dentro de `backend`: conferem as regras de cálculo e se uma demanda
cadastrada pelo `POST /demandas` aparece no dashboard.
