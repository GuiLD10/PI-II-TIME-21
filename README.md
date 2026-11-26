<!-- Autor: Guilherme Lange Dallora — README do projeto (descrição, equipe e como rodar). -->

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

## Como rodar o sistema (passo a passo)

No Windows, para iniciar no dia a dia, dê dois cliques em `iniciar-demandtrack.cmd`
na pasta do projeto. O arquivo abre o Docker Desktop se necessario, inicia o MySQL
e o servidor e abre a pagina de login. Ele usa a porta configurada em
`backend/.env`. Deixe a janela "DemandTrack - Servidor" aberta enquanto usar o sistema.

### 1. Instale os programas (só na primeira vez)

- [Git](https://git-scm.com/downloads)
- [Node.js 24 LTS](https://nodejs.org/en/download/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (sobe o MySQL sozinho)

Para conferir, abra o terminal e rode `node -v`: deve aparecer `v24...`.

### 2. Baixe o projeto

```bash
git clone https://github.com/GuiLD10/PI-II-TIME-21.git
cd PI-II-TIME-21
```

Se já tem o projeto, atualize com `git checkout main` e `git pull`.

### 3. Suba o banco de dados

Abra o **Docker Desktop**, espere ele ficar pronto e, na raiz do projeto, rode:

```bash
docker compose down
docker compose up -d
```

O `down` apaga o banco antigo e o `up` cria um novo, com as tabelas e os dados
de exemplo (`database/01-criar-tabelas.sql` e `database/02-carga-inicial.sql`).
**Faça isso sempre que atualizar o projeto:** se o banco for de uma versão antiga,
a API dá erro (por exemplo, a versão 1.1.0 criou a coluna `ativo` em `usuario_projeto`).
Espere uns 20 segundos depois do `up`: o MySQL demora um pouco para ficar pronto
na primeira vez.

### 4. Instale as dependências e ligue o servidor

```bash
cd backend
npm ci
npm run dev
```

Quando aparecer `Servidor rodando em http://localhost:3000`, deixe esse terminal aberto.
No PowerShell, se aparecer erro de `npm.ps1`, use `npm.cmd` no lugar de `npm`
(`npm.cmd ci` e `npm.cmd run dev`).

### 5. Abra o sistema no navegador

**http://localhost:3000/frontend/pages/login.html**

A senha de todas as contas é `123456`:

| E-mail | Perfil | O que pode fazer |
|---|---|---|
| `guilherme@demandtrack.com` | Administrador | Tudo: projetos, equipes, usuários, perfis e demandas |
| `mateus@demandtrack.com` | Líder de Projeto | Gerencia as demandas dos projetos aos quais está vinculado |
| `marcelo@demandtrack.com` | Membro da Equipe | Comenta e move as demandas atribuídas a ele |
| `teste@gmail.com` | Membro da Equipe | Igual ao Marcelo, mas só no projeto DemandTrack Web |

Para trocar de usuário, clique em **Sair** no topo da tela.

### 6. Para desligar

- Servidor: no terminal dele, aperte `Ctrl + C`.
- Banco: na raiz do projeto, `docker compose down`.

### Testes automáticos (opcional)

Com o banco rodando, dentro de `backend`:

```bash
npm test
```

Os testes gravam dados no banco. Rode-os num banco recém-criado (passo 3) e
recrie o banco de novo antes de apresentar.

### Problemas comuns

| Problema | Solução |
|---|---|
| "Não foi possível conectar à API" na tela | O servidor não está ligado: refaça o passo 4 |
| Erro de conexão com o MySQL ao ligar o servidor | Abra o Docker Desktop e refaça o passo 3; espere o MySQL ficar pronto |
| Erro `Unknown column 'ativo'` ou dados estranhos | Banco de versão antiga: refaça o passo 3 |
| Porta 3000 ocupada | Crie `backend/.env` com `PORT=3001` (copie de `backend/.env.example`) e abra `http://localhost:3001/frontend/pages/login.html` |
| Porta 3306 ocupada | Já existe outro MySQL ligado no computador: desligue-o ou use a Opção 2 da seção "Banco de dados" |

## Tecnologias previstas

- HTML5
- CSS3
- JavaScript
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

Com o servidor rodando, abra o sistema no navegador:
**`http://localhost:3000/frontend/pages/login.html`**.
Se a porta 3000 estiver ocupada, crie o `backend/.env` com outra porta (por
exemplo `PORT=3001`) e abra `http://localhost:3001/frontend/pages/login.html`.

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
novamente.

Os cenários de demonstração estão em `backend/requisicoes/login.http`.
Para compilar e executar os testes HTTP de sucesso e erro, dentro de `backend`:

```bash
npm test
```

**Sessão (Reunião 5).** Depois do login, `frontend/js/sessao.js` guarda o usuário
no navegador (`sessionStorage`, ou `localStorage` quando “Lembrar de mim” está
marcado), mostra o nome e o perfil no topo das telas e oferece o botão “Sair”.
Quem abre uma tela interna sem login volta para o login. Em cada requisição,
`frontend/js/api.js` envia o id do usuário no cabeçalho `X-Usuario-Id`, e o
middleware `backend/src/middlewares/autenticacao.ts` confere esse usuário no banco.
Todas as rotas, menos `POST /login`, respondem `401` sem esse cabeçalho.
É uma forma simplificada para o projeto acadêmico; num sistema real seria usado
um token assinado (JWT). O envio de e-mails de recuperação de senha não faz
parte do escopo.

### Cadastro de demandas e projetos — Reunião 4

Responsável: Mateus Giroto Mergulhão.

Os dados ficam na tabela `demandas` do MySQL, a mesma usada pelo dashboard e pela
listagem: uma demanda cadastrada aparece em `GET /demandas` e no dashboard.

| Método | Rota | Resultado |
|---|---|---|
| GET | `/projetos` | `200` com `{ dados: [...], total: 2 }` |
| POST | `/demandas` | `201` com `{ dados: demanda }` ou `400` com `{ erro: "mensagem" }` |
| PUT | `/demandas/:id` | `200` com a demanda editada (título, descrição, tipo, prioridade, responsável e prazo) |

As mesmas rotas também atendem em `/api/projetos` e `/api/demandas`.
Não existe rota `DELETE`: a exclusão física não é permitida. O cancelamento é
uma mudança de status (veja a seção “Perfis, ciclo de vida e histórico”).
`GET /projetos` devolve só os projetos que o usuário logado pode ver.

Campos do corpo JSON de `POST /demandas`:

| Campo | Obrigatório | Regra |
|---|---|---|
| `titulo` | Sim | Texto não vazio, até 150 caracteres |
| `descricao` | Sim | Texto não vazio, até 2000 caracteres |
| `tipo` | Sim | `Tarefa`, `Defeito`, `Melhoria` ou `Documentação` |
| `prioridade` | Sim | `Crítica`, `Alta`, `Média` ou `Baixa` |
| `projeto` | Sim | Projeto existente, pelo id (`demandtrack-web`) ou pelo nome (`DemandTrack Web`) |
| `responsavel` | Não | Pode ficar ausente ou em branco; se informado, deve ser um usuário existente (id ou nome) |
| `prazo` | Não | Formato `AAAA-MM-DD`, com data existente e que não seja feriado nacional |

O criador da demanda é o usuário logado. Só o Administrador e o Líder do projeto
podem cadastrar e editar (o Membro da Equipe recebe `403`).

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

A tela `demanda-cadastro.html` carrega projetos e responsáveis pela API e envia
o formulário para `POST /demandas`. Aberta com `?id=DEM-0231`, vira a tela de
edição: carrega a demanda e envia para `PUT /demandas/:id`. Erros da API
(por exemplo, prazo em feriado) aparecem na própria tela.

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
| `porStatus` / `porTipo` / `porPrioridade` | Quantidade e percentual de cada status, tipo e prioridade (inclusive os que estão zerados) |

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

Cada usuário vê no dashboard só os números dos projetos aos quais está vinculado
(o Administrador vê todos).

### Perfis, ciclo de vida e histórico — Reunião 5

Responsável: Bruno Arias Alves Cruz.

Todas as regras de permissão ficam em `backend/src/utils/permissoes.ts`.

| Ação | Administrador | Líder de Projeto | Membro da Equipe |
|---|---|---|---|
| Ver projetos e demandas | Todos | Só dos projetos vinculados | Só dos projetos vinculados |
| Cadastrar e editar demanda | Sim | Nos projetos vinculados | Não |
| Alterar responsável, prioridade e prazo | Sim | Nos projetos vinculados | Não |
| Mudar status | Todas as transições | Todas, nos projetos vinculados | Só nas demandas dele: Aberta → Em andamento → Em revisão |
| Cancelar | Sim | Nos projetos vinculados | Não |
| Comentar e ver histórico | Sim | Sim | Sim |
| Criar projeto e escolher/trocar o líder | Sim | Não | Não |
| Montar a equipe do projeto | Sim | Não | Não |
| Ver usuários | Todos | Só os colegas dos projetos vinculados | Só os colegas dos projetos vinculados |
| Cadastrar usuários e mudar perfis | Sim | Não | Não |

O líder de um projeto é a coluna `lider_id` da tabela `projetos`. Projeto, líder,
equipe e usuários são informações estruturais: só o Administrador altera (itens 2.1.1 a 2.1.3).

### Administração de projetos e usuários

Responsável: Bruno Arias Alves Cruz.

Telas: `frontend/pages/projetos.html` (todos os perfis consultam; os botões de alterar aparecem
conforme a permissão) e `frontend/pages/usuarios.html` (só Administrador; o link
some do menu para os outros perfis).

| Método | Rota | Quem pode | Resultado |
|---|---|---|---|
| POST | `/projetos` | Administrador | Corpo `{ nome, descricao, liderId }`. `201`; o líder entra na equipe sozinho |
| PUT | `/projetos/:id` | Administrador | Edita nome, descrição e líder |
| PUT | `/projetos/:id/equipe` | Administrador | Corpo `{ usuarioIds: [...] }` com a equipe completa |
| POST | `/usuarios` | Administrador | Corpo `{ nome, email, senha, perfil }`. `201`, `409` se o e-mail já existe |
| PATCH | `/usuarios/:id/perfil` | Administrador | Corpo `{ perfil }` |

Regras: o líder escolhido precisa ter o perfil Líder de Projeto; o líder não
sai da equipe do próprio projeto; ninguém muda o próprio perfil; quem lidera
algum projeto só deixa de ser Líder depois que o projeto recebe outro líder.
Tirar alguém da equipe não apaga a linha de `usuario_projeto`: só marca
`ativo = FALSE`.

Os testes automáticos estão em `backend/tests/vinculos-e-perfis.test.cjs`.

Ciclo de vida do status: Aberta → Em andamento → Em revisão → Concluída, e
Em revisão pode voltar para Em andamento. Não é possível concluir direto de
Em andamento nem voltar para Aberta. O cancelamento vale em qualquer status,
menos depois de concluída.

| Método | Rota | Resultado |
|---|---|---|
| PATCH | `/demandas/:id/status` | Corpo `{ "status": "revisao" }`. `400` para transição inválida, `403` sem permissão |
| GET | `/demandas/:id/historico` | Alterações de status, responsável, prioridade e prazo, com quem alterou e quando |
| GET | `/demandas/:id` | Também devolve `permissoes`: o que o usuário logado pode fazer na demanda |

O histórico é gravado automaticamente na tabela `historico` a cada mudança de
status (inclusive o cancelamento), responsável, prioridade ou prazo. Ele nunca é
apagado. Na tela de detalhes aparecem só os botões que o perfil logado pode usar.

**Feriado nacional.** No cadastro e na edição, o prazo é conferido na API externa
[BrasilAPI](https://brasilapi.com.br/api/feriados/v1/2026)
(`backend/src/services/feriado.service.ts`). Se for feriado nacional, a API
responde `400` e a tela mostra a mensagem. Sem internet, a consulta falha com
`503` e o prazo não é salvo.

Os cenários de demonstração estão em `backend/requisicoes/regras-demanda.http`,
e os testes automáticos em `backend/tests/regras-demanda.test.cjs`.
