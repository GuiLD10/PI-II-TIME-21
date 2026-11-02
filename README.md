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
- MySQL 8
- Git
- GitHub
- GitHub Projects

O backend usa **Node.js 24 LTS**, TypeScript e Express. A versão está indicada em
`.nvmrc` e em `backend/package.json`. Instale a versão 24.x pelo
[site oficial do Node.js](https://nodejs.org/en/download/) ou use `nvm install 24`
e `nvm use 24`, caso já tenha um gerenciador de versões.

### Banco de dados (MySQL)

Responsável: Bruno Arias Alves Cruz.

Todos os dados da API (usuários, projetos, demandas, comentários e histórico)
ficam num banco **MySQL 8**. Os scripts estão na pasta `database/`:

| Arquivo | O que faz |
|---|---|
| `database/01-criar-tabelas.sql` | Cria o banco `demandtrack` e as tabelas `usuarios`, `projetos`, `usuario_projeto`, `demandas`, `comentarios` e `historico` |
| `database/02-carga-inicial.sql` | Cadastra os usuários dos três perfis, os projetos, demandas de exemplo, comentários e histórico |

Nenhuma tabela usa exclusão física: demandas são canceladas mudando o status, e o
histórico só recebe novas linhas.

**Opção 1 — com Docker (mais simples).** Com o
[Docker Desktop](https://www.docker.com/products/docker-desktop/) aberto, na raiz do repositório:

```bash
docker compose up -d
```

Na primeira vez, o MySQL cria o banco e executa os dois scripts sozinho. Para
apagar tudo e recriar o banco com os dados iniciais:

```bash
docker compose down
docker compose up -d
```

Os testes automáticos (`npm test`) também usam este banco, então o MySQL precisa
estar rodando. Eles cadastram demandas de teste: antes de uma apresentação, recrie
o banco com os dois comandos acima.

**Opção 2 — MySQL instalado no computador.** Execute os dois scripts, em ordem,
no MySQL Workbench (ou no terminal com `mysql -u root -p < database/01-criar-tabelas.sql`
e depois `mysql -u root -p < database/02-carga-inicial.sql`).

**Conexão da API com o banco.** Copie `backend/.env.example` para `backend/.env`
e ajuste usuário e senha, se forem diferentes. Os valores padrão (`root`/`root`,
porta `3306`) já funcionam com o Docker.

| Variável | Padrão | Significado |
|---|---|---|
| `DB_HOST` | `localhost` | Endereço do MySQL |
| `DB_PORT` | `3306` | Porta do MySQL |
| `DB_USER` | `root` | Usuário do banco |
| `DB_PASSWORD` | `root` | Senha do banco |
| `DB_NAME` | `demandtrack` | Nome do banco |

A conexão fica em `backend/src/database/conexao.ts`, e todo o SQL da API fica na
pasta `backend/src/repositories/`.

### Instalação e execução

Com o banco já rodando (veja a seção acima), na raiz do repositório:

```bash
cd backend
npm ci
npm run dev
```

No PowerShell, se houver bloqueio do arquivo `npm.ps1`, use `npm.cmd` no lugar
de `npm`, por exemplo: `npm.cmd run dev` e `npm.cmd test`.

Sem o arquivo `.env`, o servidor usa a porta `3000` e os dados de conexão padrão
do Docker. Para personalizar, copie `backend/.env.example` para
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

Os usuários ficam na tabela `usuarios` do MySQL. A rota recebe e-mail e senha,
confere no banco e retorna o usuário com seu perfil. O banco guarda só o hash
SHA-256 da senha, e a senha nunca é devolvida pela API.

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
de recuperação continuam pendentes.

### Cadastro de demandas e projetos — Reunião 4

Responsável: Mateus Giroto Mergulhão.

Os dados ficam na tabela `demandas` do MySQL, a mesma usada pelo dashboard e pela
listagem: uma demanda cadastrada aparece em `GET /demandas` e no dashboard.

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
calculados a partir das mesmas demandas do MySQL usadas pela listagem e pelo cadastro. Os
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
