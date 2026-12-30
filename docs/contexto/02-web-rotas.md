# 2. Web: estrutura, layouts, navegação e páginas

## `src/`

```
src/
├── proxy.ts            "middleware" do Next 16: reescreve ?estado=X para /previa/X/<rota> (só Relatório e Alertas)
├── app/
│   ├── layout.tsx      raiz: fontes, <html class="dark" lang="pt-BR">, <Providers>
│   ├── providers.tsx   QueryClientProvider + SessionProvider + cópia local do cache
│   ├── globals.css     tokens (:root + @theme), keyframes, comportamentos globais, reduced-motion
│   ├── (app)/          área logada (55 páginas) → SessionGate("app") + shell/
│   └── (onboarding)/   entrada, cadastro, primeiros passos, termos (22 páginas)
├── components/         usado por mais de uma feature
│   ├── layout/         Sidebar, Rail, BottomNav, MobileHeader, Page, menu da conta, ocultar valores
│   ├── ui/             primitivos próprios (Button, Panel, Card, form, diálogos, chips…)
│   ├── states/         estados de tela: skeleton, erro, vazio, avisos, só no protótipo
│   ├── charts/         ChartBox/ChartFit/Donut/ValueBars/Inspector (SVG próprio)
│   ├── chat/           abrir o chat a partir de qualquer tela
│   └── market/         busca de ativo
├── features/<funcionalidade>/  <tela>-screen.ts (hook que lê a API) · regras puras · components/
├── lib/                api.ts, api-query.ts, api-contract/ (gerado), session.tsx, format/, entradas de formulário…
├── stores/             zustand: auth-flow, chat-panel, privacy, settings, spending-month, goal-draft…
├── hooks/              hooks usados por mais de uma feature
└── types/              tipos compartilhados (`Cents`)
```

As importações só descem: `app` usa `features`, que usa o compartilhado (`components`, `hooks`, `lib`,
`stores`). Uma feature não importa de outra. O ESLint cobra.

Alias `@/*` → `src/*`. Rotas e textos em **português** (`/gastos`, `/metas/nova`); código em inglês.

## Layouts e porteiro de sessão

- `(app)/layout.tsx`: `<SessionGate area="app"><AppShell>` (`src/app/(app)/shell/app-shell.tsx`).
- `(onboarding)/onboarding/layout.tsx`: `SessionGate area="onboarding"` (exige conta). `entrar/layout.tsx`:
  `area="entrada"` (quem já entrou volta). `boas-vindas/layout.tsx` existe também.
- `SessionGate` (`features/acesso/components/session-gate.tsx`, regra pura em `session-redirect.ts`):
  - sem sessão → `/boas-vindas`; sem plano → `/onboarding/cpf`; com plano → app; `entrada` com sessão → `/`.
  - `loading`: "Preparando sua conta…"; `unavailable`: aviso + "Tentar de novo". **No protótipo não faz nada.**
- `(app)/error.tsx`: erro inesperado dentro do shell (`StateBlock` + retry).

### AppShell (`app/(app)/shell/`)

Responsivo por container queries (`@container` no `<main>`; breakpoints `@tab`, `@desk`):
compacto <600 (BottomNav) · médio 600–1199 (Rail + atalho do chat na borda) · ≥1200 (Sidebar +
painel de conversas à direita; conversa fixa a partir de 1600). Comportamento por rota em
`lib/navigation.ts → shellConfig(pathname)`: `aside` (`history`|`home`|false), `fab`, `bottomNav`,
`mobileFab`, `tabletChat`. Formulários (`isForm`) não têm barra inferior (ação fixa no rodapé).
O chat fecha ao entrar em `/perfil*` e `/configuracoes`. `?valores=ocultos` oculta valores;
`?chat=historico|nova|<uuid>` abre o painel de conversa (histórico, conversa nova ou uma conversa).

### Navegação (`lib/navigation.ts`)

`mainNav` (Início, Gastos, Assinaturas, Investimentos, Simulador, Metas, Relatórios, Alertas),
`bottomNav` (Início, Gastos, **Conversar** central, Investir, Alertas com contador), `accountMenu` (Assinaturas, Simulador, Metas, Relatórios),
`accountLinks` (Meu perfil, Configurações), `isActive` (prefixos `match`/`exclude`).
Breadcrumb: obrigatório nas telas do app (ver `CLAUDE.md`). O número de avisos vem de `/v1/screens/shell` (`use-nav-badge.ts`).

## Páginas (77 `page.tsx`)

Padrão: `page.tsx` fino → `<Algo>Screen` (client). Abas principais em `<rota>-screen.tsx` com prop
`estado`; `page.tsx` não lê `searchParams` (rota estática). As páginas por id chamam a API só com uuid e
mostram 404 para o resto.

### Área logada `(app)`

| Rota                                                                   | Tela                                      | Dados                                      |
| ---------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------ |
| `/`                                                                    | Início (blocos editáveis)                 | **API**                                    |
| `/notificacoes`                                                        | Notificações por assunto, em páginas      | **API**                                    |
| `/gastos`                                                              | Gastos (blocos editáveis, seletor de mês) | **API**                                    |
| `/gastos/lancamentos`, `/gastos/lancamentos/[id]`                      | Lista em páginas e detalhe                | **API**                                    |
| `/gastos/categorias/[categoria]`                                       | Uma categoria no mês                      | **API**                                    |
| `/gastos/futuros`, `/gastos/futuros/novo`                              | Gastos futuros, sugestões e projeção      | **API**                                    |
| `/assinaturas`, `/[id]`, `/calendario`                                 | Assinaturas                               | **API**                                    |
| `/investimentos`                                                       | Visão geral e globo                       | **API**                                    |
| `/investimentos/posicoes`, `/novo`, `/duplicidade`                     | Posições, cadastro e repetidos            | **API**                                    |
| `/investimentos/[ativo]` + `/eventos`, `/detalhes`, `/grafico`         | Página do ativo (id da posição)           | **API**                                    |
| `/investimentos/alocacao`, `/alocacao/perfis`                          | Alocação e perfis (4 classes)             | **API**                                    |
| `/investimentos/bens/[bem]`, `/bens/imovel/novo`, `/bens/veiculo/novo` | Bens                                      | **API**                                    |
| `/simulador`, `/corte`, `/objetivo`, `/salvas`                         | Simulador (as contas são da API)          | **API**; protótipo sem login               |
| `/metas`, `/metas/[id]`, `/metas/nova`                                 | Metas                                     | **API**                                    |
| `/relatorio`, `/relatorio/linha-do-tempo`                              | Relatório e exportação                    | **API**; protótipo sem login               |
| `/alertas`                                                             | Tetos, preços e histórico de avisos       | **API**; protótipo sem login               |
| `/alertas/precos` (+ `/[id]`, `/editar`), `/alertas/novo-preco`        | Alertas de preço                          | **API**; protótipo sem login               |
| `/alertas/tetos` (+ `/[id]`, `/editar`), `/alertas/novo-teto`          | Tetos de gasto                            | **API**; protótipo sem login               |
| `/conversas`, `/conversas/[id]`, `/conversas/historico`                | Chat                                      | **API**                                    |
| `/perfil`, `/perfil/editar`, `/perfil/senha`, `/perfil/excluir-conta`  | Conta                                     | **API**; senha pelo Supabase               |
| `/perfil/planos`                                                       | Planos, uso e cobrança                    | **API**; compra pela loja ainda não existe |
| `/perfil/editar/email`, `/perfil/bancos/[banco]/renovar`               | Trocar e-mail, renovar banco              | só protótipo (404 com login)               |
| `/perfil/investidor`, `/investidor/resultado`                          | Refazer o perfil de investidor            | **API**                                    |
| `/configuracoes`                                                       | Avisos, aparência, segurança e dados      | **API** (avisos); aparência no navegador   |
| `/previa/[estado]/[[...rota]]`                                         | Estados do protótipo (Relatório, Alertas) | interna (`proxy.ts`)                       |

O endereço da API de cada tela está em [05](05-fluxos-de-dados.md#mapa-tela--hook--endpoints).

### Onboarding/entrada `(onboarding)`

`/boas-vindas` (+`/criar`, `/codigo`), `/entrar` (+`/email`, `/codigo`, `/esqueci`, `/nova-senha`),
`/desbloqueio`, `/onboarding/cpf`, `/onboarding/perfil` (+`/[pergunta]`, `/resultado`),
`/onboarding/bancos` (+`/[banco]`, `/conectando`, `/erro`, `/sucesso`), `/onboarding/avisos`,
`/onboarding/plano`, `/termos`, `/privacidade`.
Reais: login e cadastro (Supabase + `/v1/auth/*`), CPF, plano, perfil de investidor (perguntas, resultado e
gravação pela API) e canais de aviso. Etapas: 1 Plano, 2 Bancos, 3 Perfil, 4 Avisos. **A conexão de banco é
protótipo**: segue o roteiro do design, sem resumo inventado. `/desbloqueio` dá 404 com login.
Telas desenhadas ainda sem dado real: [08-funcionalidades-futuras.md](08-funcionalidades-futuras.md).

## O que é real e o que é protótipo

Com as três variáveis `NEXT_PUBLIC_*`, toda tela da área logada lê a API. Sem nenhuma, o site é um
protótipo: Início, Gastos, Assinaturas, Investimentos, Metas e o chat mostram o estado de erro, e as telas
que ainda têm dados de exemplo (`features/*/prototype*.ts`) continuam navegáveis. `PrototypeOnly`
(`components/states/prototype-only.tsx`) dá 404, numa conta real, à tela que a API ainda não atende.

## Estados de tela

Protótipo: `?estado=carregando|erro|sem-internet|vazio|excluida` (`parseScreenState`), só no Relatório e em
Alertas. Real: carregando desenha os cards com "—"; erro só quando não há nada para mostrar
(`isLoadingError`); vazio ou usuário novo quando a API diz que não há dados.
