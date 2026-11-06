-- =====================================================================
-- Autor: Bruno Arias Alves Cruz
-- 01-criar-tabelas.sql — cria o banco e as tabelas do sistema de demandas (MySQL 8).
--
-- Ordem das tabelas: primeiro as que não dependem de ninguém (usuarios),
-- depois as que apontam para elas por chave estrangeira (FOREIGN KEY).
--
-- Regra do escopo: nada é apagado fisicamente. Por isso não existe
-- ON DELETE CASCADE: o banco recusa apagar um registro que outro usa.
-- =====================================================================

-- Garante que acentos (ç, ã, é...) sejam gravados corretamente.
SET NAMES utf8mb4;

-- Recria o banco do zero sempre que o script é executado.
DROP DATABASE IF EXISTS demandtrack;
CREATE DATABASE demandtrack CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE demandtrack;

-- ---------------------------------------------------------------------
-- USUARIOS: pessoas que fazem login. O perfil define as permissões.
-- A senha não é guardada pura: guardamos o hash SHA-256 dela.
-- ---------------------------------------------------------------------
CREATE TABLE usuarios (
  id          VARCHAR(20)  NOT NULL,           -- ex.: USR-001
  nome        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL,
  senha_hash  CHAR(64)     NOT NULL,           -- SHA-256 em hexadecimal tem 64 caracteres
  perfil      ENUM('Administrador', 'Líder de Projeto', 'Membro da Equipe') NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_usuarios_email (email)         -- dois usuários não podem ter o mesmo e-mail
);

-- ---------------------------------------------------------------------
-- PROJETOS: cada projeto tem um líder e várias demandas.
-- ---------------------------------------------------------------------
CREATE TABLE projetos (
  id         VARCHAR(50)  NOT NULL,            -- ex.: demandtrack-web
  nome       VARCHAR(100) NOT NULL,
  descricao  VARCHAR(500) NOT NULL,
  lider_id   VARCHAR(20)  NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_projetos_lider FOREIGN KEY (lider_id) REFERENCES usuarios (id)
);

-- ---------------------------------------------------------------------
-- USUARIO_PROJETO: quais usuários estão vinculados a quais projetos.
-- É uma tabela "muitos para muitos": um usuário pode estar em vários
-- projetos e um projeto pode ter vários usuários.
-- Bruno Arias Alves Cruz — tirar alguém da equipe não apaga a linha:
-- só marca ativo = FALSE (nada é apagado fisicamente).
-- ---------------------------------------------------------------------
CREATE TABLE usuario_projeto (
  usuario_id  VARCHAR(20) NOT NULL,
  projeto_id  VARCHAR(50) NOT NULL,
  ativo       BOOLEAN     NOT NULL DEFAULT TRUE,  -- FALSE = saiu da equipe do projeto
  PRIMARY KEY (usuario_id, projeto_id),        -- o mesmo vínculo não pode repetir
  CONSTRAINT fk_up_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
  CONSTRAINT fk_up_projeto FOREIGN KEY (projeto_id) REFERENCES projetos (id)
);

-- ---------------------------------------------------------------------
-- DEMANDAS: a entidade principal do sistema.
-- ENUM limita os valores aceitos, igual às listas do escopo.
-- ---------------------------------------------------------------------
CREATE TABLE demandas (
  id              VARCHAR(20)   NOT NULL,      -- ex.: DEM-0231
  titulo          VARCHAR(150)  NOT NULL,
  descricao       VARCHAR(2000) NOT NULL,
  tipo            ENUM('tarefa', 'defeito', 'melhoria', 'documentacao') NOT NULL,
  prioridade      ENUM('critica', 'alta', 'media', 'baixa') NOT NULL,
  -- Toda demanda nova começa como "aberta" (item 2.2.3 do escopo).
  status          ENUM('aberta', 'andamento', 'revisao', 'concluida', 'cancelada') NOT NULL DEFAULT 'aberta',
  projeto_id      VARCHAR(50)   NOT NULL,      -- obrigatória: toda demanda pertence a um projeto
  responsavel_id  VARCHAR(20)   NULL,          -- pode ficar em branco na criação
  criador_id      VARCHAR(20)   NOT NULL,
  -- O próprio banco preenche a data de criação.
  criado_em       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  -- ON UPDATE faz o banco atualizar esta data sozinho a cada UPDATE na linha.
  atualizado_em   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  prazo           DATE          NULL,          -- prazo de finalização (opcional)
  PRIMARY KEY (id),
  CONSTRAINT fk_demandas_projeto     FOREIGN KEY (projeto_id)     REFERENCES projetos (id),
  CONSTRAINT fk_demandas_responsavel FOREIGN KEY (responsavel_id) REFERENCES usuarios (id),
  CONSTRAINT fk_demandas_criador     FOREIGN KEY (criador_id)     REFERENCES usuarios (id)
);

-- ---------------------------------------------------------------------
-- COMENTARIOS: sempre ligados a uma demanda e a um usuário,
-- com data e hora gravadas automaticamente (item 2.2.6).
-- ---------------------------------------------------------------------
CREATE TABLE comentarios (
  id          INT           NOT NULL AUTO_INCREMENT,  -- o banco gera 1, 2, 3...
  demanda_id  VARCHAR(20)   NOT NULL,
  usuario_id  VARCHAR(20)   NOT NULL,
  texto       VARCHAR(2000) NOT NULL,
  criado_em   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_comentarios_demanda FOREIGN KEY (demanda_id) REFERENCES demandas (id),
  CONSTRAINT fk_comentarios_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
);

-- ---------------------------------------------------------------------
-- HISTORICO: cada alteração relevante de uma demanda vira uma linha
-- (status, responsável, prioridade, prazo, cancelamento — item 2.2.7).
-- Exemplo: Mateus alterou "status" de "aberta" para "andamento".
-- O sistema só faz INSERT aqui; nunca UPDATE nem DELETE.
-- ---------------------------------------------------------------------
CREATE TABLE historico (
  id              INT          NOT NULL AUTO_INCREMENT,
  demanda_id      VARCHAR(20)  NOT NULL,
  usuario_id      VARCHAR(20)  NOT NULL,       -- quem fez a alteração
  campo           VARCHAR(30)  NOT NULL,       -- status, responsavel, prioridade, prazo...
  valor_anterior  VARCHAR(255) NULL,
  valor_novo      VARCHAR(255) NULL,
  alterado_em     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_historico_demanda FOREIGN KEY (demanda_id) REFERENCES demandas (id),
  CONSTRAINT fk_historico_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
);
