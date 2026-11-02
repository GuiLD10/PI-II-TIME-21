-- =====================================================================
-- Autor: Bruno Arias Alves Cruz
-- 02-carga-inicial.sql — dados iniciais para demonstrar o sistema.
--
-- Projetos e usuários ficam pré-cadastrados (o escopo permite, item 2.1).
-- As demandas cobrem todos os status, tipos e prioridades, para mostrar
-- filtros, busca, ordenação e os indicadores do dashboard.
-- Os dados são os mesmos que a API usava em memória na Reunião 4.
-- =====================================================================

SET NAMES utf8mb4;
USE demandtrack;

-- ---------------------------------------------------------------------
-- Usuários dos três perfis. A senha de todos é 123456.
-- SHA2('123456', 256) calcula o hash; a senha pura não fica no banco.
-- ---------------------------------------------------------------------
INSERT INTO usuarios (id, nome, email, senha_hash, perfil) VALUES
  ('USR-001', 'Guilherme',        'guilherme@demandtrack.com', SHA2('123456', 256), 'Administrador'),
  ('USR-002', 'Mateus',           'mateus@demandtrack.com',    SHA2('123456', 256), 'Líder de Projeto'),
  ('USR-004', 'Marcelo',          'marcelo@demandtrack.com',   SHA2('123456', 256), 'Membro da Equipe'),
  ('USR-005', 'Usuário de Teste', 'teste@gmail.com',           SHA2('123456', 256), 'Membro da Equipe');

-- ---------------------------------------------------------------------
-- Projetos. Mateus (Líder de Projeto) lidera os dois.
-- ---------------------------------------------------------------------
INSERT INTO projetos (id, nome, descricao, lider_id) VALUES
  ('demandtrack-web', 'DemandTrack Web', 'Interface de acompanhamento de demandas.', 'USR-002'),
  ('demandtrack-api', 'DemandTrack API', 'API de gerenciamento de demandas.',        'USR-002');

-- ---------------------------------------------------------------------
-- Vínculos usuário x projeto. O usuário de teste só participa do Web.
-- ---------------------------------------------------------------------
INSERT INTO usuario_projeto (usuario_id, projeto_id) VALUES
  ('USR-001', 'demandtrack-web'), ('USR-001', 'demandtrack-api'),
  ('USR-002', 'demandtrack-web'), ('USR-002', 'demandtrack-api'),
  ('USR-004', 'demandtrack-web'), ('USR-004', 'demandtrack-api'),
  ('USR-005', 'demandtrack-web');

-- ---------------------------------------------------------------------
-- Demandas com datas fixas (a maioria com prazo já vencido,
-- para aparecerem como "atrasadas" no dashboard).
-- ---------------------------------------------------------------------
INSERT INTO demandas
  (id, titulo, descricao, tipo, prioridade, status, projeto_id, responsavel_id, criador_id, criado_em, atualizado_em, prazo)
VALUES
  ('DEM-0198', 'Documentar endpoints da API de demandas',
   'Documentar os contratos JSON, parâmetros de consulta e códigos HTTP dos endpoints.',
   'documentacao', 'baixa', 'aberta', 'demandtrack-api', NULL, 'USR-002', '2026-08-01 09:00:00', '2026-08-01 09:00:00', NULL),
  ('DEM-0201', 'Tela de exportação de relatórios',
   'Permitir a exportação de relatórios em CSV. Atividade cancelada após revisão do escopo.',
   'tarefa', 'baixa', 'cancelada', 'demandtrack-web', NULL, 'USR-002', '2026-08-05 09:00:00', '2026-08-05 09:00:00', NULL),
  ('DEM-0219', 'Ajustar responsividade do dashboard',
   'Adaptar os indicadores e gráficos para dispositivos móveis e tablets.',
   'melhoria', 'media', 'concluida', 'demandtrack-web', 'USR-004', 'USR-002', '2026-08-10 09:00:00', '2026-08-10 09:00:00', '2026-08-28'),
  ('DEM-0225', 'Implementar autenticação JWT no backend',
   'Implementar autenticação JWT e verificar as permissões dos três perfis de usuário.',
   'tarefa', 'critica', 'andamento', 'demandtrack-api', 'USR-004', 'USR-002', '2026-08-18 09:00:00', '2026-08-18 09:00:00', '2026-09-05'),
  ('DEM-0228', 'Corrigir badge de cancelada sem riscado',
   'Ajustar o estilo visual do status cancelada na tabela e nos detalhes.',
   'defeito', 'media', 'revisao', 'demandtrack-web', 'USR-002', 'USR-002', '2026-08-22 09:00:00', '2026-08-22 09:00:00', '2026-09-10'),
  ('DEM-0230', 'Implementar API de feriados nacionais',
   'Integrar o calendário de feriados nacionais para validar datas de entrega.',
   'tarefa', 'critica', 'revisao', 'demandtrack-api', 'USR-002', 'USR-002', '2026-08-20 09:00:00', '2026-08-20 09:00:00', '2026-09-02'),
  ('DEM-0231', 'Corrigir erro no filtro por responsável',
   'O filtro por responsável continua exibindo todas as demandas. Revisar os parâmetros de consulta e combinar os filtros de responsável e projeto.',
   'defeito', 'alta', 'andamento', 'demandtrack-web', 'USR-001', 'USR-002', '2026-08-25 09:00:00', '2026-08-25 09:00:00', '2026-09-15'),
  ('DEM-0233', 'Adicionar validação de prazo com API de feriados',
   'Validar o prazo de finalização considerando dias úteis e feriados nacionais.',
   'melhoria', 'alta', 'aberta', 'demandtrack-web', 'USR-001', 'USR-002', '2026-08-29 09:00:00', '2026-08-29 09:00:00', '2026-09-20');

-- ---------------------------------------------------------------------
-- Demandas com datas relativas a hoje (CURDATE()), para o painel
-- "Próximos prazos" do dashboard sempre ter prazos pela frente,
-- não importa em que dia o script seja executado.
-- ---------------------------------------------------------------------
INSERT INTO demandas
  (id, titulo, descricao, tipo, prioridade, status, projeto_id, responsavel_id, criador_id, criado_em, atualizado_em, prazo)
VALUES
  ('DEM-0234', 'Revisar layout da tela de login',
   'Ajustar espaçamentos e contraste dos campos e botões da tela de login.',
   'melhoria', 'media', 'andamento', 'demandtrack-web', 'USR-004', 'USR-002',
   CURDATE() - INTERVAL 6 DAY, CURDATE() - INTERVAL 6 DAY, CURDATE() + INTERVAL 1 DAY),
  ('DEM-0235', 'Criar índices na tabela de demandas',
   'Criar índices para as colunas usadas nos filtros da listagem de demandas.',
   'tarefa', 'alta', 'aberta', 'demandtrack-api', 'USR-001', 'USR-002',
   CURDATE() - INTERVAL 3 DAY, CURDATE() - INTERVAL 3 DAY, CURDATE() + INTERVAL 4 DAY),
  ('DEM-0236', 'Corrigir colunas cortadas da tabela no celular',
   'Em telas pequenas, as últimas colunas da tabela de demandas ficam cortadas.',
   'defeito', 'critica', 'andamento', 'demandtrack-web', 'USR-002', 'USR-002',
   CURDATE() - INTERVAL 2 DAY, CURDATE() - INTERVAL 2 DAY, CURDATE() + INTERVAL 6 DAY),
  ('DEM-0237', 'Criar tela de listagem de projetos',
   'Criar a tela de projetos que o menu lateral já referencia.',
   'tarefa', 'media', 'aberta', 'demandtrack-web', 'USR-001', 'USR-002',
   CURDATE() - INTERVAL 1 DAY, CURDATE() - INTERVAL 1 DAY, CURDATE() + INTERVAL 12 DAY),
  ('DEM-0238', 'Documentar rota de login',
   'Descrever o corpo, as respostas e os erros da rota POST /login.',
   'documentacao', 'baixa', 'aberta', 'demandtrack-api', NULL, 'USR-002',
   CURDATE() - INTERVAL 1 DAY, CURDATE() - INTERVAL 1 DAY, CURDATE() + INTERVAL 22 DAY);

-- ---------------------------------------------------------------------
-- Comentários de exemplo na demanda DEM-0231.
-- ---------------------------------------------------------------------
INSERT INTO comentarios (demanda_id, usuario_id, texto, criado_em) VALUES
  ('DEM-0231', 'USR-001', 'Identifiquei o problema no parâmetro de responsável. Vou revisar a filtragem.', '2026-08-25 14:30:00'),
  ('DEM-0231', 'USR-002', 'Verifique também a combinação com o filtro de projeto.',                      '2026-08-26 09:15:00'),
  ('DEM-0231', 'USR-001', 'Vou submeter a correção para revisão.',                                        '2026-08-27 16:42:00');

-- ---------------------------------------------------------------------
-- Histórico de exemplo: como a DEM-0231 chegou ao estado atual.
-- ---------------------------------------------------------------------
INSERT INTO historico (demanda_id, usuario_id, campo, valor_anterior, valor_novo, alterado_em) VALUES
  ('DEM-0231', 'USR-002', 'responsavel', NULL,     'Guilherme', '2026-08-25 10:00:00'),
  ('DEM-0231', 'USR-001', 'status',      'aberta', 'andamento', '2026-08-25 14:00:00');
