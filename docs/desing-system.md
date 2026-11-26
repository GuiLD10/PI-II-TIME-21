<!-- Autor: Guilherme Lange Dallora — guia de estilo visual do sistema. -->

## Guia de Estilo

Referência única de tipografia, cores, componentes e layout do sistema. Todo membro da equipe deve seguir estes padrões para manter a interface consistente entre as telas desenvolvidas por pessoas diferentes.

---

### 1. Fontes

Importar ambas via Google Fonts no `<head>` de cada página:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
```

| Variável CSS | Família | Uso |
|---|---|---|
| `--font-ui` | `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` | Toda a interface: títulos, corpo, botões, formulários |
| `--font-mono` | `'IBM Plex Mono', 'Courier New', monospace` | Dados: IDs de demanda, datas, contadores, labels de badges |

---

### 2. Escala tipográfica (base 16 px)

**Inter** para toda a interface e **IBM Plex Mono** reservada para dados (IDs, datas, contadores do dashboard e labels de badges). Essa mistura reforça a linguagem de "ferramenta de desenvolvimento" do sistema.

| Token | Tamanho | Peso | Uso |
|---|---|---|---|
| `--text-2xl` | 2.25rem (36 px) | 700, mono | Números de dashboard |
| `--text-xl` | 1.75rem (28 px) | 700 | Título de página |
| `--text-lg` | 1.375rem (22 px) | 700 | Título de seção |
| `--text-md` | 1.125rem (18 px) | 600 | Título de card / demanda |
| `--text-base` | 1rem (16 px) | 400 | Corpo de texto padrão |
| `--text-sm` | 0.875rem (14 px) | 400 | Texto de apoio, tabelas, formulários |
| `--text-xs` | 0.75rem (12 px) | 500, mono | IDs, datas, legendas, metadados |

---

### 3. Cores

Azul e branco como base. O azul principal (`--color-primary-500`) é usado para ações e destaques; os tons escuros (`900`/`700`) são reservados para cabeçalho, sidebar e texto sobre fundo escuro. Status e prioridade têm paletas semânticas próprias — **nunca** use essas cores para outra finalidade.

#### Azul da marca

| Variável CSS | Hex | Uso |
|---|---|---|
| `--color-primary-900` | `#0B2559` | Sidebar, cabeçalho escuro |
| `--color-primary-700` | `#123C8C` | Avatares, acentos escuros |
| `--color-primary-600` | `#1A50B8` | Hover de botões, links |
| `--color-primary-500` | `#2563EB` | Ações primárias, destaques, foco |
| `--color-primary-100` | `#DCE7FB` | Fundo de avatares, halo de foco |
| `--color-primary-50` | `#F0F5FE` | Hover de linhas de tabela |

#### Neutros e texto

| Variável CSS | Hex | Uso |
|---|---|---|
| `--color-white` | `#FFFFFF` | Fundo de superfícies e cards |
| `--color-bg` | `#F6F8FB` | Fundo geral da aplicação |
| `--color-surface` | `#FFFFFF` | Fundo de componentes |
| `--color-border` | `#DCE3ED` | Bordas padrão |
| `--color-border-strong` | `#B9C6D9` | Bordas de campos e botões secondary |
| `--color-text` | `#10203A` | Texto principal |
| `--color-text-secondary` | `#56698A` | Texto de apoio |
| `--color-text-muted` | `#8C9AB5` | Legendas e metadados |

#### Status da demanda

| Variável (cor / fundo) | Hex | Label |
|---|---|---|
| `--status-aberta` / `--status-aberta-bg` | `#64748B` / `#EEF1F5` | Aberta |
| `--status-andamento` / `--status-andamento-bg` | `#2563EB` / `#E5EEFD` | Em andamento |
| `--status-revisao` / `--status-revisao-bg` | `#7C3AED` / `#F1E9FE` | Em revisão |
| `--status-concluida` / `--status-concluida-bg` | `#16A34A` / `#E4F6EA` | Concluída |
| `--status-cancelada` / `--status-cancelada-bg` | `#94A3B8` / `#F1F3F6` | Cancelada (texto riscado) |

#### Prioridade

| Variável (cor / fundo) | Hex | Label |
|---|---|---|
| `--priority-critica` / `--priority-critica-bg` | `#DC2626` / `#FCE8E8` | Crítica (peso 700) |
| `--priority-alta` / `--priority-alta-bg` | `#EA580C` / `#FDEEE3` | Alta |
| `--priority-media` / `--priority-media-bg` | `#B45309` / `#FCF1DD` | Média |
| `--priority-baixa` / `--priority-baixa-bg` | `#16A34A` / `#E4F6EA` | Baixa |

#### Semânticas gerais

| Variável CSS | Hex | Uso |
|---|---|---|
| `--color-danger` | `#DC2626` | Erros e ações destrutivas |
| `--color-danger-bg` | `#FCE8E8` | Fundo de erros |
| `--color-success` | `#16A34A` | Sucesso |

---

### 4. Espaçamento — Grade de 8 px

Usar **sempre** múltiplos destes valores para `padding`, `margin` e `gap`. Nunca usar valores arbitrários (ex: `13px`, `10px`). Isso é o que garante que telas feitas por pessoas diferentes fiquem visualmente alinhadas.

| Token | Valor | Regra prática |
|---|---|---|
| `--space-1` | 4 px | — |
| `--space-2` | 8 px | Dentro de componentes (botão, campo, badge) |
| `--space-3` | 12 px | Dentro de componentes |
| `--space-4` | 16 px | Entre componentes de um mesmo bloco |
| `--space-5` | 24 px | Entre componentes de um mesmo bloco |
| `--space-6` | 32 px | Entre seções da página |
| `--space-7` | 48 px | Entre seções da página |
| `--space-8` | 64 px | — |

---

### 5. Raio de borda e sombras

| Token | Valor | Uso |
|---|---|---|
| `--radius-sm` | 6 px | Botões, campos de formulário, foco |
| `--radius-md` | 10 px | Cards, tabelas |
| `--radius-lg` | 14 px | App shell (container principal) |
| `--shadow-sm` | `0 1px 2px rgba(16,32,58,0.06)` | Cards |
| `--shadow-md` | `0 4px 16px rgba(16,32,58,0.08)` | App shell, modais |

---

### 6. Layout

| Token | Valor |
|---|---|
| `--sidebar-width` | 240 px |
| `--header-height` | 64 px |

---

### 7. Reset e base global

Aplicar em todas as páginas:

```css
* { box-sizing: border-box; }

html, body {
  margin: 0;
  padding: 0;
  background: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-ui);
  font-size: var(--text-base);
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3, h4 { margin: 0 0 var(--space-2) 0; font-weight: 700; letter-spacing: -0.01em; }
p { margin: 0 0 var(--space-3) 0; color: var(--color-text-secondary); }
a { color: var(--color-primary-600); text-decoration: none; }
a:hover { text-decoration: underline; }

:focus-visible {
  outline: 2px solid var(--color-primary-500);
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}

code { font-family: var(--font-mono); }
```

---

### 8. Botões

Quatro variantes com papel fixo — **não criar novas cores de botão**. Combinar variante + tamanho.

| Classe | Papel | Aparência |
|---|---|---|
| `.btn-primary` | Ação principal (uma por tela: criar, salvar) | Fundo azul `primary-500`, texto branco |
| `.btn-secondary` | Ação alternativa (cancelar, voltar) | Fundo branco, borda forte, texto azul |
| `.btn-ghost` | Ação de baixo peso (links em tabelas/cards) | Transparente, texto cinza |
| `.btn-danger` | Ação destrutiva/irreversível (cancelar demanda) | Fundo branco, borda/texto vermelho |

Tamanhos: `.btn-sm` (6 px 12 px, 12 px), padrão (10 px 18 px, 14 px) e `.btn-lg` (13 px 24 px, 16 px). Estado desabilitado via atributo `disabled` (opacidade 45%).

```css
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  font-family: var(--font-ui);
  font-weight: 600;
  font-size: var(--text-sm);
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  padding: 10px 18px;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, transform 0.05s ease;
  line-height: 1.2;
}
.btn:active { transform: translateY(1px); }

.btn-primary { background: var(--color-primary-500); color: var(--color-white); }
.btn-primary:hover { background: var(--color-primary-600); }

.btn-secondary { background: var(--color-white); color: var(--color-primary-600); border-color: var(--color-border-strong); }
.btn-secondary:hover { background: var(--color-primary-50); border-color: var(--color-primary-500); }

.btn-ghost { background: transparent; color: var(--color-text-secondary); }
.btn-ghost:hover { background: var(--color-bg); color: var(--color-text); }

.btn-danger { background: var(--color-white); color: var(--color-danger); border-color: #F3C4C4; }
.btn-danger:hover { background: var(--color-danger-bg); }

.btn-sm { padding: 6px 12px; font-size: var(--text-xs); }
.btn-lg { padding: 13px 24px; font-size: var(--text-base); }
.btn:disabled { opacity: 0.45; cursor: not-allowed; }
```

Exemplo de uso:

```html
<button class="btn btn-primary">Salvar demanda</button>
<button class="btn btn-secondary">Cancelar</button>
<button class="btn btn-ghost">Ver histórico</button>
<button class="btn btn-danger">Cancelar demanda</button>
<button class="btn btn-primary" disabled>Desabilitado</button>
```

---

### 9. Cabeçalho e navegação (App Shell)

Sidebar fixa à esquerda (240 px) em azul escuro com os módulos do sistema; barra superior com busca e usuário logado. Esse mesmo casco (`app-shell`) envolve todas as telas internas do sistema.

- **Sidebar** (`.app-sidebar`): fundo `primary-900`, contém logo e itens de navegação (`.nav-item`). O item ativo recebe `.active` (fundo `primary-600`).
- **Topbar** (`.app-topbar`): altura de 64 px, com campo de busca à esquerda e avatar + nome do usuário à direita.
- **Área de conteúdo** (`.app-body`): fundo `--color-bg`.

```css
.app-shell {
  display: grid;
  grid-template-columns: var(--sidebar-width) 1fr;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-md);
  background: var(--color-white);
}

.app-sidebar {
  background: var(--color-primary-900);
  color: var(--color-white);
  padding: var(--space-5) var(--space-3);
}

.app-sidebar .logo {
  font-family: var(--font-mono);
  font-weight: 600;
  font-size: var(--text-md);
  color: var(--color-white);
  padding: 0 var(--space-3) var(--space-5);
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.app-sidebar .logo .dot {
  width: 8px; height: 8px;
  border-radius: 50%;
  background: var(--color-primary-500);
}

.nav-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  font-weight: 500;
  color: #B9C6E8;
  margin-bottom: 2px;
  cursor: pointer;
}
.nav-item .ic { width: 18px; height: 18px; border-radius: 4px; background: rgba(255,255,255,0.15); flex-shrink: 0; }
.nav-item:hover { background: rgba(255,255,255,0.06); color: var(--color-white); }
.nav-item.active { background: var(--color-primary-600); color: var(--color-white); }

.app-main { display: flex; flex-direction: column; }

.app-topbar {
  height: var(--header-height);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--space-5);
}

.app-topbar .search {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: 8px 14px;
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  width: 260px;
  background: var(--color-bg);
}

.app-topbar .user {
  display: flex; align-items: center; gap: var(--space-2);
  font-size: var(--text-sm); font-weight: 600;
}

.avatar {
  width: 32px; height: 32px; border-radius: 50%;
  background: var(--color-primary-100); color: var(--color-primary-700);
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-mono); font-size: var(--text-xs); font-weight: 700;
}

.app-body { padding: var(--space-5); background: var(--color-bg); }
```

Exemplo de uso:

```html
<div class="app-shell">
  <aside class="app-sidebar">
    <div class="logo"><span class="dot"></span>DemandTrack</div>
    <div class="nav-item active"><span class="ic"></span>Dashboard</div>
    <div class="nav-item"><span class="ic"></span>Demandas</div>
    <div class="nav-item"><span class="ic"></span>Projetos</div>
    <div class="nav-item"><span class="ic"></span>Usuários</div>
  </aside>
  <main class="app-main">
    <div class="app-topbar">
      <div class="search">Buscar por título ou descrição…</div>
      <div class="user"><div class="avatar">GH</div>Guilherme</div>
    </div>
    <div class="app-body">
      <!-- conteúdo da página aqui -->
    </div>
  </main>
</div>
```

---

### 10. Badges de status e prioridade

Elemento-assinatura do sistema: badges com ponto colorido + texto em monoespaçada. Aparecem sempre no mesmo formato em cards, tabelas e dashboard — **nunca mude a forma**, apenas a cor/label.

**Status:** `.badge-aberta`, `.badge-andamento`, `.badge-revisao`, `.badge-concluida`, `.badge-cancelada`
**Prioridade:** `.badge-p-critica`, `.badge-p-alta`, `.badge-p-media`, `.badge-p-baixa`

```css
.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 999px;
  white-space: nowrap;
}
.badge .dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }

/* Status */
.badge-aberta      { background: var(--status-aberta-bg);     color: var(--status-aberta); }
.badge-aberta .dot { background: var(--status-aberta); }
.badge-andamento      { background: var(--status-andamento-bg); color: var(--status-andamento); }
.badge-andamento .dot { background: var(--status-andamento); }
.badge-revisao      { background: var(--status-revisao-bg); color: var(--status-revisao); }
.badge-revisao .dot { background: var(--status-revisao); }
.badge-concluida      { background: var(--status-concluida-bg); color: var(--status-concluida); }
.badge-concluida .dot { background: var(--status-concluida); }
.badge-cancelada      { background: var(--status-cancelada-bg); color: var(--status-cancelada); text-decoration: line-through; }
.badge-cancelada .dot { background: var(--status-cancelada); }

/* Prioridade */
.badge-p-critica { background: var(--priority-critica-bg); color: var(--priority-critica); font-weight: 700; }
.badge-p-critica .dot { background: var(--priority-critica); }
.badge-p-alta { background: var(--priority-alta-bg); color: var(--priority-alta); }
.badge-p-alta .dot { background: var(--priority-alta); }
.badge-p-media { background: var(--priority-media-bg); color: var(--priority-media); }
.badge-p-media .dot { background: var(--priority-media); }
.badge-p-baixa { background: var(--priority-baixa-bg); color: var(--priority-baixa); }
.badge-p-baixa .dot { background: var(--priority-baixa); }
```

Exemplo de uso:

```html
<!-- Status -->
<span class="badge badge-aberta"><span class="dot"></span>Aberta</span>
<span class="badge badge-andamento"><span class="dot"></span>Em andamento</span>
<span class="badge badge-revisao"><span class="dot"></span>Em revisão</span>
<span class="badge badge-concluida"><span class="dot"></span>Concluída</span>
<span class="badge badge-cancelada"><span class="dot"></span>Cancelada</span>

<!-- Prioridade -->
<span class="badge badge-p-critica"><span class="dot"></span>Crítica</span>
<span class="badge badge-p-alta"><span class="dot"></span>Alta</span>
<span class="badge badge-p-media"><span class="dot"></span>Média</span>
<span class="badge badge-p-baixa"><span class="dot"></span>Baixa</span>
```

---

### 11. Cards

Dois usos principais: cards de estatística (dashboard) e cards de demanda (listagens em grade / kanban).

```css
.card {
  background: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-4);
  box-shadow: var(--shadow-sm);
}
.card-grid { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }

/* Card de estatística */
.stat-card .stat-label {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: var(--space-2);
}
.stat-card .stat-value {
  font-family: var(--font-mono);
  font-size: var(--text-2xl);
  font-weight: 600;
  color: var(--color-text);
  line-height: 1;
}
.stat-card.accent { border-left: 3px solid var(--color-primary-500); }

/* Card de demanda */
.demand-card { display: flex; flex-direction: column; gap: var(--space-2); }
.demand-card .id { font-family: var(--font-mono); font-size: var(--text-xs); color: var(--color-text-muted); }
.demand-card .title { font-size: var(--text-md); font-weight: 600; }
.demand-card .badges { display: flex; gap: var(--space-2); flex-wrap: wrap; margin: var(--space-1) 0; }
.demand-card .footer {
  display: flex; align-items: center; justify-content: space-between;
  padding-top: var(--space-2); margin-top: var(--space-1);
  border-top: 1px solid var(--color-border);
  font-size: var(--text-xs); color: var(--color-text-muted);
}
```

Exemplo de uso:

```html
<!-- Card de estatística -->
<div class="card stat-card accent">
  <div class="stat-label">Total de demandas</div>
  <div class="stat-value">128</div>
</div>

<!-- Card de demanda -->
<div class="card demand-card">
  <div class="id">DEM-0231</div>
  <div class="title">Corrigir erro no filtro por responsável</div>
  <div class="badges">
    <span class="badge badge-andamento"><span class="dot"></span>Em andamento</span>
    <span class="badge badge-p-alta"><span class="dot"></span>Alta</span>
  </div>
  <div class="footer">
    <span>Projeto: DemandTrack Web</span>
    <span>Prazo: 15/09</span>
  </div>
</div>
```

---

### 12. Tabelas

Usada na listagem principal de demandas. Cabeçalho em monoespaçada maiúscula sobre fundo cinza claro; linha destaca em azul claro no hover.

```css
.table-wrap {
  background: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
}

table { width: 100%; border-collapse: collapse; font-size: var(--text-sm); }

thead th {
  text-align: left;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-text-muted);
  background: var(--color-bg);
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

tbody td {
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text);
  vertical-align: middle;
}
tbody tr:last-child td { border-bottom: none; }
tbody tr:hover { background: var(--color-primary-50); }
td.mono, .id-cell { font-family: var(--font-mono); color: var(--color-text-secondary); font-size: var(--text-xs); }
```

Exemplo de uso:

```html
<div class="table-wrap">
  <table>
    <thead>
      <tr>
        <th>ID</th><th>Título</th><th>Tipo</th>
        <th>Prioridade</th><th>Status</th><th>Responsável</th><th>Prazo</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="id-cell">DEM-0231</td>
        <td>Corrigir erro no filtro por responsável</td>
        <td>Defeito</td>
        <td><span class="badge badge-p-alta"><span class="dot"></span>Alta</span></td>
        <td><span class="badge badge-andamento"><span class="dot"></span>Em andamento</span></td>
        <td>Guilherme</td>
        <td class="mono">15/09/2026</td>
      </tr>
    </tbody>
  </table>
</div>
```

---

### 13. Formulários

Label em maiúscula pequena acima do campo; borda azul e halo suave no foco; mensagem de erro em vermelho abaixo do campo.

```css
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); max-width: 640px; }
.form-grid .full { grid-column: 1 / -1; }

.field { display: flex; flex-direction: column; gap: 6px; }
.field label {
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.03em;
}
.field .hint {
  font-size: var(--text-xs); color: var(--color-text-muted);
  font-weight: 400; text-transform: none; letter-spacing: normal;
}

.field input, .field select, .field textarea {
  font-family: var(--font-ui);
  font-size: var(--text-sm);
  color: var(--color-text);
  padding: 10px 12px;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  background: var(--color-white);
}
.field input:focus, .field select:focus, .field textarea:focus {
  outline: none;
  border-color: var(--color-primary-500);
  box-shadow: 0 0 0 3px var(--color-primary-100);
}

.field textarea { resize: vertical; min-height: 88px; font-family: var(--font-ui); }
.field.error input { border-color: var(--color-danger); }
.field .error-msg { font-size: var(--text-xs); color: var(--color-danger); font-weight: 500; }
```

Exemplo de uso:

```html
<div class="form-grid">
  <div class="field full">
    <label>Título</label>
    <input type="text" placeholder="Ex.: Corrigir erro no filtro por responsável">
  </div>
  <div class="field full">
    <label>Descrição</label>
    <textarea placeholder="Descreva a demanda…"></textarea>
  </div>
  <div class="field">
    <label>Tipo</label>
    <select>
      <option>Tarefa</option><option>Defeito</option>
      <option>Melhoria</option><option>Documentação</option>
    </select>
  </div>
  <div class="field">
    <label>Prioridade</label>
    <select>
      <option>Baixa</option><option>Média</option>
      <option>Alta</option><option>Crítica</option>
    </select>
  </div>
  <div class="field error">
    <label>Prazo de finalização</label>
    <input type="date">
    <span class="error-msg">Esta data é feriado nacional — escolha outra.</span>
  </div>
  <div class="field">
    <label>Responsável <span class="hint">(opcional)</span></label>
    <select>
      <option>Não atribuído</option><option>Guilherme</option><option>Ana</option>
    </select>
  </div>
  <div class="field full" style="flex-direction:row; gap:var(--space-3); margin-top:var(--space-2);">
    <button class="btn btn-primary">Salvar demanda</button>
    <button class="btn btn-secondary">Cancelar</button>
  </div>
</div>
```

---

### 14. Responsividade

Em telas com largura ≤ 720 px, a sidebar é ocultada e os formulários colapsam para coluna única:

```css
@media (max-width: 720px) {
  .app-shell { grid-template-columns: 1fr; }
  .app-sidebar { display: none; }
  .form-grid { grid-template-columns: 1fr; }
}
```

---

### Variáveis CSS completas (copiar para o projeto)

```css
:root {
  /* Cores — base */
  --color-white: #FFFFFF;
  --color-bg: #F6F8FB;
  --color-surface: #FFFFFF;
  --color-border: #DCE3ED;
  --color-border-strong: #B9C6D9;

  /* Cores — texto */
  --color-text: #10203A;
  --color-text-secondary: #56698A;
  --color-text-muted: #8C9AB5;

  /* Cores — azul principal (marca) */
  --color-primary-900: #0B2559;
  --color-primary-700: #123C8C;
  --color-primary-600: #1A50B8;
  --color-primary-500: #2563EB;
  --color-primary-100: #DCE7FB;
  --color-primary-50:  #F0F5FE;

  /* Cores — status da demanda */
  --status-aberta: #64748B;
  --status-aberta-bg: #EEF1F5;
  --status-andamento: #2563EB;
  --status-andamento-bg: #E5EEFD;
  --status-revisao: #7C3AED;
  --status-revisao-bg: #F1E9FE;
  --status-concluida: #16A34A;
  --status-concluida-bg: #E4F6EA;
  --status-cancelada: #94A3B8;
  --status-cancelada-bg: #F1F3F6;

  /* Cores — prioridade */
  --priority-critica: #DC2626;
  --priority-critica-bg: #FCE8E8;
  --priority-alta: #EA580C;
  --priority-alta-bg: #FDEEE3;
  --priority-media: #B45309;
  --priority-media-bg: #FCF1DD;
  --priority-baixa: #16A34A;
  --priority-baixa-bg: #E4F6EA;

  /* Semânticas gerais */
  --color-danger: #DC2626;
  --color-danger-bg: #FCE8E8;
  --color-success: #16A34A;

  /* Tipografia */
  --font-ui: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: 'IBM Plex Mono', 'Courier New', monospace;

  /* Escala tipográfica (base 16px) */
  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-md: 1.125rem;
  --text-lg: 1.375rem;
  --text-xl: 1.75rem;
  --text-2xl: 2.25rem;

  /* Espaçamento — grade de 8px */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-7: 48px;
  --space-8: 64px;

  /* Raio e sombra */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --shadow-sm: 0 1px 2px rgba(16, 32, 58, 0.06);
  --shadow-md: 0 4px 16px rgba(16, 32, 58, 0.08);

  /* Layout */
  --sidebar-width: 240px;
  --header-height: 64px;
}
```

---
