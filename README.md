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

## Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) — versão LTS (22.x ou superior)
- npm (incluso com o Node.js)

### Backend

1. Acesse a pasta do backend:

```bash
cd backend
```

2. Instale as dependências:

```bash
npm install
```

3. Configure as variáveis de ambiente:

```bash
cp .env.example .env
```

O arquivo `.env` já vem com as configurações padrão (porta 3000, ambiente development). Ajuste se necessário.

4. Inicie o servidor em modo de desenvolvimento:

```bash
npm run dev
```

5. Verifique se o servidor está funcionando acessando no navegador ou via terminal:

```
http://localhost:3000
```

### Scripts disponíveis (backend)

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia o servidor com hot-reload (desenvolvimento) |
| `npm run build` | Compila o TypeScript para a pasta `dist/` |
| `npm start` | Executa o servidor a partir do build compilado |

### Endpoints disponíveis (backend)

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/health` | Verificação do estado do servidor |
| GET | `/api/dashboard` | Dados da tela de dashboard: resumo, distribuição por status e tipo, demandas recentes e demandas que exigem atenção |

> A tela de dashboard (`frontend/pages/dashboard.html`) carrega seus dados de `http://localhost:3000/api/dashboard`. Para ela exibir as informações, o backend precisa estar em execução (`npm run dev`).

Projeto acadêmico desenvolvido para a disciplina Projeto Integrador II — PUC-Campinas — 2026.
