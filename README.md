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

## API de demandas e comentários (Reunião 4)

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

Para executar os testes HTTP automatizados, incluindo respostas de erro:

```bash
npm test
```
