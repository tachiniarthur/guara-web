# Progresso da refatoração e da auditoria (guara-web)

- **Fase atual:** concluída (revisão, refatoração, auditoria e relatório)
- **O que foi feito:** Todos os arquivos revisados, refatorados e auditados; achados corrigidos, justificados ou em pendencias.md
- **Próximo passo:** Nada pendente nesta rodada. Quem publica confere pendencias.md
- **Contagem:** 739 arquivos; qualidade 739; segurança 739

Para continuar: ler este arquivo, conferir `git status` e seguir do próximo passo. Não criar tarefas
agendadas. Fora da lista: documentação, imagens, `pnpm-lock.yaml` e arquivos gerados
(`migrations/meta`, builds, caches).

## Arquivos

### raiz

- [x] qualidade · [x] segurança · `.env.example`
- [x] qualidade · [x] segurança · `.gitignore`

### .husky

- [x] qualidade · [x] segurança · `.husky/commit-msg`
- [x] qualidade · [x] segurança · `.husky/pre-commit`

### raiz

- [x] qualidade · [x] segurança · `.nvmrc`
- [x] qualidade · [x] segurança · `.prettierignore`
- [x] qualidade · [x] segurança · `commitlint.config.js`
- [x] qualidade · [x] segurança · `components.json`
- [x] qualidade · [x] segurança · `eslint.config.js`
- [x] qualidade · [x] segurança · `next.config.ts`
- [x] qualidade · [x] segurança · `openapi-ts.config.ts`
- [x] qualidade · [x] segurança · `package.json`
- [x] qualidade · [x] segurança · `pnpm-workspace.yaml`
- [x] qualidade · [x] segurança · `postcss.config.mjs`
- [x] qualidade · [x] segurança · `prettier.config.js`

### scripts

- [x] qualidade · [x] segurança · `scripts/generate-globe-dots.mjs`

### src/app/(app)/alertas

- [x] qualidade · [x] segurança · `src/app/(app)/alertas/alerts-screen.tsx`

### src/app/(app)/alertas/novo-preco

- [x] qualidade · [x] segurança · `src/app/(app)/alertas/novo-preco/page.tsx`

### src/app/(app)/alertas/novo-teto

- [x] qualidade · [x] segurança · `src/app/(app)/alertas/novo-teto/page.tsx`

### src/app/(app)/alertas

- [x] qualidade · [x] segurança · `src/app/(app)/alertas/page.tsx`

### src/app/(app)/alertas/precos/[id]/editar

- [x] qualidade · [x] segurança · `src/app/(app)/alertas/precos/[id]/editar/page.tsx`

### src/app/(app)/alertas/precos/[id]

- [x] qualidade · [x] segurança · `src/app/(app)/alertas/precos/[id]/page.tsx`

### src/app/(app)/alertas/precos

- [x] qualidade · [x] segurança · `src/app/(app)/alertas/precos/page.tsx`

### src/app/(app)/alertas/tetos/[id]/editar

- [x] qualidade · [x] segurança · `src/app/(app)/alertas/tetos/[id]/editar/page.tsx`

### src/app/(app)/alertas/tetos/[id]

- [x] qualidade · [x] segurança · `src/app/(app)/alertas/tetos/[id]/page.tsx`

### src/app/(app)/alertas/tetos

- [x] qualidade · [x] segurança · `src/app/(app)/alertas/tetos/page.tsx`

### src/app/(app)/assinaturas/[id]

- [x] qualidade · [x] segurança · `src/app/(app)/assinaturas/[id]/page.tsx`

### src/app/(app)/assinaturas/calendario

- [x] qualidade · [x] segurança · `src/app/(app)/assinaturas/calendario/page.tsx`

### src/app/(app)/assinaturas

- [x] qualidade · [x] segurança · `src/app/(app)/assinaturas/page.tsx`
- [x] qualidade · [x] segurança · `src/app/(app)/assinaturas/subscriptions-screen.tsx`

### src/app/(app)/configuracoes

- [x] qualidade · [x] segurança · `src/app/(app)/configuracoes/page.tsx`

### src/app/(app)/conversas/[id]

- [x] qualidade · [x] segurança · `src/app/(app)/conversas/[id]/page.tsx`

### src/app/(app)/conversas/historico

- [x] qualidade · [x] segurança · `src/app/(app)/conversas/historico/page.tsx`

### src/app/(app)/conversas

- [x] qualidade · [x] segurança · `src/app/(app)/conversas/page.tsx`

### src/app/(app)

- [x] qualidade · [x] segurança · `src/app/(app)/error.tsx`

### src/app/(app)/gastos/categorias/[categoria]

- [x] qualidade · [x] segurança · `src/app/(app)/gastos/categorias/[categoria]/page.tsx`

### src/app/(app)/gastos/futuros/novo

- [x] qualidade · [x] segurança · `src/app/(app)/gastos/futuros/novo/page.tsx`

### src/app/(app)/gastos/futuros

- [x] qualidade · [x] segurança · `src/app/(app)/gastos/futuros/page.tsx`

### src/app/(app)/gastos/lancamentos/[id]

- [x] qualidade · [x] segurança · `src/app/(app)/gastos/lancamentos/[id]/page.tsx`

### src/app/(app)/gastos/lancamentos

- [x] qualidade · [x] segurança · `src/app/(app)/gastos/lancamentos/page.tsx`

### src/app/(app)/gastos

- [x] qualidade · [x] segurança · `src/app/(app)/gastos/page.tsx`
- [x] qualidade · [x] segurança · `src/app/(app)/gastos/spending-blocks.ts`
- [x] qualidade · [x] segurança · `src/app/(app)/gastos/spending-screen.tsx`

### src/app/(app)

- [x] qualidade · [x] segurança · `src/app/(app)/home-blocks.ts`
- [x] qualidade · [x] segurança · `src/app/(app)/home-screen.tsx`

### src/app/(app)/investimentos/[ativo]/detalhes

- [x] qualidade · [x] segurança · `src/app/(app)/investimentos/[ativo]/detalhes/page.tsx`

### src/app/(app)/investimentos/[ativo]/eventos

- [x] qualidade · [x] segurança · `src/app/(app)/investimentos/[ativo]/eventos/page.tsx`

### src/app/(app)/investimentos/[ativo]/grafico

- [x] qualidade · [x] segurança · `src/app/(app)/investimentos/[ativo]/grafico/page.tsx`

### src/app/(app)/investimentos/[ativo]

- [x] qualidade · [x] segurança · `src/app/(app)/investimentos/[ativo]/page.tsx`

### src/app/(app)/investimentos/alocacao

- [x] qualidade · [x] segurança · `src/app/(app)/investimentos/alocacao/page.tsx`

### src/app/(app)/investimentos/alocacao/perfis

- [x] qualidade · [x] segurança · `src/app/(app)/investimentos/alocacao/perfis/page.tsx`

### src/app/(app)/investimentos/bens/[bem]

- [x] qualidade · [x] segurança · `src/app/(app)/investimentos/bens/[bem]/page.tsx`

### src/app/(app)/investimentos/bens/imovel/novo

- [x] qualidade · [x] segurança · `src/app/(app)/investimentos/bens/imovel/novo/page.tsx`

### src/app/(app)/investimentos/bens/veiculo/novo

- [x] qualidade · [x] segurança · `src/app/(app)/investimentos/bens/veiculo/novo/page.tsx`

### src/app/(app)/investimentos/duplicidade

- [x] qualidade · [x] segurança · `src/app/(app)/investimentos/duplicidade/page.tsx`

### src/app/(app)/investimentos

- [x] qualidade · [x] segurança · `src/app/(app)/investimentos/investments-screen.tsx`

### src/app/(app)/investimentos/novo

- [x] qualidade · [x] segurança · `src/app/(app)/investimentos/novo/page.tsx`

### src/app/(app)/investimentos

- [x] qualidade · [x] segurança · `src/app/(app)/investimentos/page.tsx`

### src/app/(app)/investimentos/posicoes

- [x] qualidade · [x] segurança · `src/app/(app)/investimentos/posicoes/page.tsx`

### src/app/(app)

- [x] qualidade · [x] segurança · `src/app/(app)/layout.tsx`

### src/app/(app)/metas/[id]

- [x] qualidade · [x] segurança · `src/app/(app)/metas/[id]/page.tsx`

### src/app/(app)/metas/nova

- [x] qualidade · [x] segurança · `src/app/(app)/metas/nova/page.tsx`

### src/app/(app)/metas

- [x] qualidade · [x] segurança · `src/app/(app)/metas/page.tsx`

### src/app/(app)/notificacoes

- [x] qualidade · [x] segurança · `src/app/(app)/notificacoes/page.tsx`

### src/app/(app)

- [x] qualidade · [x] segurança · `src/app/(app)/page.test.tsx`
- [x] qualidade · [x] segurança · `src/app/(app)/page.tsx`

### src/app/(app)/perfil/bancos/[banco]/renovar

- [x] qualidade · [x] segurança · `src/app/(app)/perfil/bancos/[banco]/renovar/page.tsx`

### src/app/(app)/perfil/editar/email

- [x] qualidade · [x] segurança · `src/app/(app)/perfil/editar/email/page.tsx`

### src/app/(app)/perfil/editar

- [x] qualidade · [x] segurança · `src/app/(app)/perfil/editar/page.tsx`

### src/app/(app)/perfil/excluir-conta

- [x] qualidade · [x] segurança · `src/app/(app)/perfil/excluir-conta/page.tsx`

### src/app/(app)/perfil/investidor

- [x] qualidade · [x] segurança · `src/app/(app)/perfil/investidor/page.tsx`

### src/app/(app)/perfil/investidor/resultado

- [x] qualidade · [x] segurança · `src/app/(app)/perfil/investidor/resultado/page.tsx`

### src/app/(app)/perfil

- [x] qualidade · [x] segurança · `src/app/(app)/perfil/page.tsx`

### src/app/(app)/perfil/planos

- [x] qualidade · [x] segurança · `src/app/(app)/perfil/planos/page.tsx`

### src/app/(app)/perfil/senha

- [x] qualidade · [x] segurança · `src/app/(app)/perfil/senha/page.tsx`

### src/app/(app)/previa/[estado]/[[...rota]]

- [x] qualidade · [x] segurança · `src/app/(app)/previa/[estado]/[[...rota]]/page.tsx`

### src/app/(app)/relatorio/linha-do-tempo

- [x] qualidade · [x] segurança · `src/app/(app)/relatorio/linha-do-tempo/page.tsx`

### src/app/(app)/relatorio

- [x] qualidade · [x] segurança · `src/app/(app)/relatorio/page.tsx`

### src/app/(app)/shell

- [x] qualidade · [x] segurança · `src/app/(app)/shell/address-effects.tsx`
- [x] qualidade · [x] segurança · `src/app/(app)/shell/app-shell.tsx`
- [x] qualidade · [x] segurança · `src/app/(app)/shell/chat-asides.tsx`
- [x] qualidade · [x] segurança · `src/app/(app)/shell/report-chat-aside.tsx`
- [x] qualidade · [x] segurança · `src/app/(app)/shell/shell-chrome.tsx`
- [x] qualidade · [x] segurança · `src/app/(app)/shell/use-chat-follows-route.ts`
- [x] qualidade · [x] segurança · `src/app/(app)/shell/use-chat-layout.ts`
- [x] qualidade · [x] segurança · `src/app/(app)/shell/use-prefetch-screens.ts`

### src/app/(app)/simulador/corte

- [x] qualidade · [x] segurança · `src/app/(app)/simulador/corte/page.tsx`

### src/app/(app)/simulador/objetivo

- [x] qualidade · [x] segurança · `src/app/(app)/simulador/objetivo/page.tsx`

### src/app/(app)/simulador

- [x] qualidade · [x] segurança · `src/app/(app)/simulador/page.tsx`

### src/app/(app)/simulador/salvas

- [x] qualidade · [x] segurança · `src/app/(app)/simulador/salvas/page.tsx`

### src/app/(onboarding)/(entrada)/boas-vindas/codigo

- [x] qualidade · [x] segurança · `src/app/(onboarding)/(entrada)/boas-vindas/codigo/page.tsx`

### src/app/(onboarding)/(entrada)/boas-vindas/criar

- [x] qualidade · [x] segurança · `src/app/(onboarding)/(entrada)/boas-vindas/criar/page.tsx`

### src/app/(onboarding)/(entrada)/boas-vindas

- [x] qualidade · [x] segurança · `src/app/(onboarding)/(entrada)/boas-vindas/page.tsx`

### src/app/(onboarding)/(entrada)/entrar/codigo

- [x] qualidade · [x] segurança · `src/app/(onboarding)/(entrada)/entrar/codigo/page.tsx`

### src/app/(onboarding)/(entrada)/entrar/email

- [x] qualidade · [x] segurança · `src/app/(onboarding)/(entrada)/entrar/email/page.tsx`

### src/app/(onboarding)/(entrada)/entrar/esqueci

- [x] qualidade · [x] segurança · `src/app/(onboarding)/(entrada)/entrar/esqueci/page.tsx`

### src/app/(onboarding)/(entrada)/entrar/nova-senha

- [x] qualidade · [x] segurança · `src/app/(onboarding)/(entrada)/entrar/nova-senha/page.tsx`

### src/app/(onboarding)/(entrada)/entrar

- [x] qualidade · [x] segurança · `src/app/(onboarding)/(entrada)/entrar/page.tsx`

### src/app/(onboarding)/(entrada)

- [x] qualidade · [x] segurança · `src/app/(onboarding)/(entrada)/layout.tsx`

### src/app/(onboarding)/desbloqueio

- [x] qualidade · [x] segurança · `src/app/(onboarding)/desbloqueio/page.tsx`

### src/app/(onboarding)/onboarding/avisos

- [x] qualidade · [x] segurança · `src/app/(onboarding)/onboarding/avisos/page.tsx`

### src/app/(onboarding)/onboarding/bancos/[banco]/conectando

- [x] qualidade · [x] segurança · `src/app/(onboarding)/onboarding/bancos/[banco]/conectando/page.tsx`

### src/app/(onboarding)/onboarding/bancos/[banco]/erro

- [x] qualidade · [x] segurança · `src/app/(onboarding)/onboarding/bancos/[banco]/erro/page.test.tsx`
- [x] qualidade · [x] segurança · `src/app/(onboarding)/onboarding/bancos/[banco]/erro/page.tsx`

### src/app/(onboarding)/onboarding/bancos/[banco]

- [x] qualidade · [x] segurança · `src/app/(onboarding)/onboarding/bancos/[banco]/page.tsx`

### src/app/(onboarding)/onboarding/bancos/[banco]/sucesso

- [x] qualidade · [x] segurança · `src/app/(onboarding)/onboarding/bancos/[banco]/sucesso/page.tsx`

### src/app/(onboarding)/onboarding/bancos

- [x] qualidade · [x] segurança · `src/app/(onboarding)/onboarding/bancos/page.tsx`

### src/app/(onboarding)/onboarding/cpf

- [x] qualidade · [x] segurança · `src/app/(onboarding)/onboarding/cpf/page.tsx`

### src/app/(onboarding)/onboarding

- [x] qualidade · [x] segurança · `src/app/(onboarding)/onboarding/layout.tsx`

### src/app/(onboarding)/onboarding/perfil/[pergunta]

- [x] qualidade · [x] segurança · `src/app/(onboarding)/onboarding/perfil/[pergunta]/page.tsx`

### src/app/(onboarding)/onboarding/perfil

- [x] qualidade · [x] segurança · `src/app/(onboarding)/onboarding/perfil/page.tsx`

### src/app/(onboarding)/onboarding/perfil/resultado

- [x] qualidade · [x] segurança · `src/app/(onboarding)/onboarding/perfil/resultado/page.tsx`

### src/app/(onboarding)/onboarding/plano

- [x] qualidade · [x] segurança · `src/app/(onboarding)/onboarding/plano/page.tsx`
- [x] qualidade · [x] segurança · `src/app/(onboarding)/onboarding/plano/plan-step.test.tsx`
- [x] qualidade · [x] segurança · `src/app/(onboarding)/onboarding/plano/plan-step.tsx`

### src/app/(onboarding)/privacidade

- [x] qualidade · [x] segurança · `src/app/(onboarding)/privacidade/page.tsx`

### src/app/(onboarding)/termos

- [x] qualidade · [x] segurança · `src/app/(onboarding)/termos/page.tsx`

### src/app

- [x] qualidade · [x] segurança · `src/app/globals.css`
- [x] qualidade · [x] segurança · `src/app/layout.tsx`
- [x] qualidade · [x] segurança · `src/app/providers.tsx`
- [x] qualidade · [x] segurança · `src/app/reset-account-stores.test.ts`
- [x] qualidade · [x] segurança · `src/app/reset-account-stores.ts`

### src/components/charts

- [x] qualidade · [x] segurança · `src/components/charts/chart-box.tsx`
- [x] qualidade · [x] segurança · `src/components/charts/chart-fit.tsx`
- [x] qualidade · [x] segurança · `src/components/charts/donut-arcs.tsx`
- [x] qualidade · [x] segurança · `src/components/charts/donut.tsx`
- [x] qualidade · [x] segurança · `src/components/charts/fitted-text.tsx`
- [x] qualidade · [x] segurança · `src/components/charts/inspector.tsx`
- [x] qualidade · [x] segurança · `src/components/charts/line-series.test.ts`
- [x] qualidade · [x] segurança · `src/components/charts/line-series.tsx`
- [x] qualidade · [x] segurança · `src/components/charts/primitives.tsx`
- [x] qualidade · [x] segurança · `src/components/charts/share-donut.tsx`
- [x] qualidade · [x] segurança · `src/components/charts/value-bars.tsx`

### src/components/chat

- [x] qualidade · [x] segurança · `src/components/chat/open-chat.tsx`

### src/components/layout

- [x] qualidade · [x] segurança · `src/components/layout/account-actions.test.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/account-actions.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/account-menu.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/bottom-nav.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/brand.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/chat-fab.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/count-up-numbers.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/mobile-header.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/onboarding-shell.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/page.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/privacy-toggle.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/rail.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/settings-effects.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/sidebar.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/use-nav-badge.ts`
- [x] qualidade · [x] segurança · `src/components/layout/user-chip.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/user-text.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/values-mask.test.tsx`
- [x] qualidade · [x] segurança · `src/components/layout/values-mask.tsx`

### src/components/market

- [x] qualidade · [x] segurança · `src/components/market/asset-fields.tsx`

### src/components/states

- [x] qualidade · [x] segurança · `src/components/states/device-notifications-alert.tsx`
- [x] qualidade · [x] segurança · `src/components/states/new-user.tsx`
- [x] qualidade · [x] segurança · `src/components/states/prototype-only.tsx`
- [x] qualidade · [x] segurança · `src/components/states/screen-state-context.tsx`
- [x] qualidade · [x] segurança · `src/components/states/screen-state.ts`
- [x] qualidade · [x] segurança · `src/components/states/skeleton.test.tsx`
- [x] qualidade · [x] segurança · `src/components/states/skeleton.tsx`
- [x] qualidade · [x] segurança · `src/components/states/state-block.tsx`
- [x] qualidade · [x] segurança · `src/components/states/status-toast.tsx`

### src/components/ui

- [x] qualidade · [x] segurança · `src/components/ui/back-link.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/bank-mark.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/breadcrumb.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/button.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/card.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/chip.ts`
- [x] qualidade · [x] segurança · `src/components/ui/collapse.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/color-swatch.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/confirm-dialog.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/count-badge.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/detail-list.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/empty-state.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/field-error.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/filter-chips.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/form-sections.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/form.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/guara-avatar.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/guara-tip.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/guide-panel.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/icon-button.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/icon-row-list.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/icon.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/list-filter.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/list-row.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/masked-field.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/mata-art-live.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/mata-art.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/mata-card.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/note.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/panel.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/password-field.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/pending-link-button.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/pill-toggle.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/presence.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/progress-bar.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/removal-dialog.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/risk-badge.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/search-field.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/section-header.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/segmented-control.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/segmented-tiles.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/slide-cell.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/sliding-group.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/spinner.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/stat-tile.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/switch.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/tag.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/text-link.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/text-parts.tsx`
- [x] qualidade · [x] segurança · `src/components/ui/warning-block.tsx`

### src/features/acesso

- [x] qualidade · [x] segurança · `src/features/acesso/auth-errors.test.ts`
- [x] qualidade · [x] segurança · `src/features/acesso/auth-errors.ts`
- [x] qualidade · [x] segurança · `src/features/acesso/auth.test.ts`
- [x] qualidade · [x] segurança · `src/features/acesso/auth.ts`

### src/features/acesso/components

- [x] qualidade · [x] segurança · `src/features/acesso/components/change-password-form.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/code-form.test.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/code-form.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/code-inputs.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/code-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/create-account-link.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/forgot-password-form.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/legal-page.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/login-form.test.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/login-form.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/new-password-fields.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/new-password-form.test.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/new-password-form.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/session-gate.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/sign-in-options.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/signup-form.test.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/signup-form.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/social-buttons.tsx`
- [x] qualidade · [x] segurança · `src/features/acesso/components/welcome-options.tsx`

### src/features/acesso

- [x] qualidade · [x] segurança · `src/features/acesso/legal-docs.ts`
- [x] qualidade · [x] segurança · `src/features/acesso/new-password-input.ts`
- [x] qualidade · [x] segurança · `src/features/acesso/session-redirect.test.ts`
- [x] qualidade · [x] segurança · `src/features/acesso/session-redirect.ts`
- [x] qualidade · [x] segurança · `src/features/acesso/sign-in-hint.ts`
- [x] qualidade · [x] segurança · `src/features/acesso/sign-up-input.ts`
- [x] qualidade · [x] segurança · `src/features/acesso/use-code-verification.ts`
- [x] qualidade · [x] segurança · `src/features/acesso/use-new-password.ts`
- [x] qualidade · [x] segurança · `src/features/acesso/use-sign-up.ts`

### src/features/alertas

- [x] qualidade · [x] segurança · `src/features/alertas/alerts-screen.ts`

### src/features/alertas/components

- [x] qualidade · [x] segurança · `src/features/alertas/components/alert-detail.tsx`
- [x] qualidade · [x] segurança · `src/features/alertas/components/alert-history-list.tsx`
- [x] qualidade · [x] segurança · `src/features/alertas/components/direction-option.tsx`
- [x] qualidade · [x] segurança · `src/features/alertas/components/price-alert-form-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/alertas/components/price-alert-form.tsx`
- [x] qualidade · [x] segurança · `src/features/alertas/components/price-alert-list.tsx`
- [x] qualidade · [x] segurança · `src/features/alertas/components/price-alert-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/alertas/components/price-alerts-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/alertas/components/price-history-chart.tsx`
- [x] qualidade · [x] segurança · `src/features/alertas/components/prototype-price-alert-form.tsx`
- [x] qualidade · [x] segurança · `src/features/alertas/components/target-line-chart.tsx`

### src/features/alertas

- [x] qualidade · [x] segurança · `src/features/alertas/price-alert-input.test.ts`
- [x] qualidade · [x] segurança · `src/features/alertas/price-alert-input.ts`
- [x] qualidade · [x] segurança · `src/features/alertas/price-scale.test.ts`
- [x] qualidade · [x] segurança · `src/features/alertas/price-scale.ts`
- [x] qualidade · [x] segurança · `src/features/alertas/prototype.ts`
- [x] qualidade · [x] segurança · `src/features/alertas/use-price-alert-form.ts`

### src/features/alocacao

- [x] qualidade · [x] segurança · `src/features/alocacao/allocation-placeholders.ts`
- [x] qualidade · [x] segurança · `src/features/alocacao/allocation-screen.ts`

### src/features/alocacao/components

- [x] qualidade · [x] segurança · `src/features/alocacao/components/allocation-card.tsx`
- [x] qualidade · [x] segurança · `src/features/alocacao/components/allocation-overview-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/alocacao/components/allocation-profiles-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/alocacao/components/allocation-status.ts`
- [x] qualidade · [x] segurança · `src/features/alocacao/components/allocation-tiles.tsx`
- [x] qualidade · [x] segurança · `src/features/alocacao/components/allocation-vs-target.tsx`
- [x] qualidade · [x] segurança · `src/features/alocacao/components/class-bar-list.tsx`
- [x] qualidade · [x] segurança · `src/features/alocacao/components/class-gap-list.tsx`
- [x] qualidade · [x] segurança · `src/features/alocacao/components/off-target-summary.tsx`
- [x] qualidade · [x] segurança · `src/features/alocacao/components/profile-link.tsx`
- [x] qualidade · [x] segurança · `src/features/alocacao/components/profile-target-card.tsx`
- [x] qualidade · [x] segurança · `src/features/alocacao/components/target-bar.tsx`

### src/features/assinaturas/components

- [x] qualidade · [x] segurança · `src/features/assinaturas/components/billing-calendar-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/assinaturas/components/billing-calendar.tsx`
- [x] qualidade · [x] segurança · `src/features/assinaturas/components/billing-month-grid.tsx`
- [x] qualidade · [x] segurança · `src/features/assinaturas/components/subscription-detail-panels.tsx`
- [x] qualidade · [x] segurança · `src/features/assinaturas/components/subscription-detail-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/assinaturas/components/subscription-list.tsx`
- [x] qualidade · [x] segurança · `src/features/assinaturas/components/subscription-stats.tsx`

### src/features/assinaturas

- [x] qualidade · [x] segurança · `src/features/assinaturas/subscriptions-screen.ts`

### src/features/conversas

- [x] qualidade · [x] segurança · `src/features/conversas/api.ts`
- [x] qualidade · [x] segurança · `src/features/conversas/chat-sizes.ts`
- [x] qualidade · [x] segurança · `src/features/conversas/chat-turns.ts`

### src/features/conversas/components

- [x] qualidade · [x] segurança · `src/features/conversas/components/chat-overlay.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/chat-panel.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/chat-sheet.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/chat-thread.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/conversation-history-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/conversation-item.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/conversation-list.test.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/conversation-list.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/conversation-menu.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/conversation-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/conversation-search-field.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/conversation-search-results.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/conversation-view.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/conversations-column.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/delete-conversation-dialog.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/exit-fullscreen-button.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/history-handle.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/history-panel.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/list-message.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/message-bubbles.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/message-composer.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/message-view.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/new-conversation-start.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/quick-prompts.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/rename-conversation-dialog.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/rich-text.test.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/rich-text.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/turn-failure.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/components/turn-view.tsx`

### src/features/conversas

- [x] qualidade · [x] segurança · `src/features/conversas/conversation-groups.test.ts`
- [x] qualidade · [x] segurança · `src/features/conversas/conversation-groups.ts`
- [x] qualidade · [x] segurança · `src/features/conversas/conversation-heading.ts`
- [x] qualidade · [x] segurança · `src/features/conversas/conversation.mock.ts`
- [x] qualidade · [x] segurança · `src/features/conversas/sse.test.ts`
- [x] qualidade · [x] segurança · `src/features/conversas/sse.ts`
- [x] qualidade · [x] segurança · `src/features/conversas/use-ask-guara.test.tsx`
- [x] qualidade · [x] segurança · `src/features/conversas/use-ask-guara.ts`
- [x] qualidade · [x] segurança · `src/features/conversas/use-conversation-search.ts`
- [x] qualidade · [x] segurança · `src/features/conversas/use-panel-chat.ts`
- [x] qualidade · [x] segurança · `src/features/conversas/use-scroll-to-latest.ts`

### src/features/gastos

- [x] qualidade · [x] segurança · `src/features/gastos/budget-form.ts`
- [x] qualidade · [x] segurança · `src/features/gastos/budgets-prototype.ts`
- [x] qualidade · [x] segurança · `src/features/gastos/budgets-screen.ts`
- [x] qualidade · [x] segurança · `src/features/gastos/category-colors.ts`
- [x] qualidade · [x] segurança · `src/features/gastos/category-screen.ts`
- [x] qualidade · [x] segurança · `src/features/gastos/chart-scale.test.ts`
- [x] qualidade · [x] segurança · `src/features/gastos/chart-scale.ts`

### src/features/gastos/components

- [x] qualidade · [x] segurança · `src/features/gastos/components/bar-layout.ts`

### src/features/gastos/components/blocks

- [x] qualidade · [x] segurança · `src/features/gastos/components/blocks/chart-block.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/blocks/chart-blocks.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/blocks/list-blocks.tsx`

### src/features/gastos/components

- [x] qualidade · [x] segurança · `src/features/gastos/components/budget-cards.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/budget-detail-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/budget-form-layout.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/budget-form-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/budget-meter.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/budget-preview-cards.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/budgets-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/category-breakdown.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/category-history-chart.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/category-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/category-summary.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/chart-legend.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/list-filters.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/month-forecast.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/month-picker.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/monthly-chart.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/new-user-spending.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/pace-chart.test.ts`
- [x] qualidade · [x] segurança · `src/features/gastos/components/pace-chart.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/prototype-budget-form.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/recent-transactions.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/transaction-browser.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/transaction-days.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/transaction-detail.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/transaction-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/transactions-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/unusual-badge.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/components/weekday-chart.tsx`

### src/features/gastos

- [x] qualidade · [x] segurança · `src/features/gastos/spending-screen.ts`
- [x] qualidade · [x] segurança · `src/features/gastos/transactions-screen.test.ts`
- [x] qualidade · [x] segurança · `src/features/gastos/transactions-screen.ts`
- [x] qualidade · [x] segurança · `src/features/gastos/use-spending-month.ts`
- [x] qualidade · [x] segurança · `src/features/gastos/use-transaction-list.test.tsx`
- [x] qualidade · [x] segurança · `src/features/gastos/use-transaction-list.ts`

### src/features/inicio

- [x] qualidade · [x] segurança · `src/features/inicio/cash-flow-layout.test.ts`
- [x] qualidade · [x] segurança · `src/features/inicio/cash-flow-layout.ts`

### src/features/inicio/components

- [x] qualidade · [x] segurança · `src/features/inicio/components/cash-flow-chart.tsx`
- [x] qualidade · [x] segurança · `src/features/inicio/components/category-budget-list.tsx`
- [x] qualidade · [x] segurança · `src/features/inicio/components/new-user-home.tsx`
- [x] qualidade · [x] segurança · `src/features/inicio/components/overview-cards.tsx`
- [x] qualidade · [x] segurança · `src/features/inicio/components/pending-card.test.tsx`
- [x] qualidade · [x] segurança · `src/features/inicio/components/pending-card.tsx`
- [x] qualidade · [x] segurança · `src/features/inicio/components/recent-transactions.tsx`
- [x] qualidade · [x] segurança · `src/features/inicio/components/summary-card.tsx`

### src/features/inicio

- [x] qualidade · [x] segurança · `src/features/inicio/home-screen.ts`

### src/features/investimentos/asset

- [x] qualidade · [x] segurança · `src/features/investimentos/asset/asset-input.test.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/asset/asset-input.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/asset/asset-placeholders.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/asset/asset-screen.ts`

### src/features/investimentos/asset/components

- [x] qualidade · [x] segurança · `src/features/investimentos/asset/components/asset-chart-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/asset/components/asset-details-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/asset/components/asset-dialogs.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/asset/components/asset-events-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/asset/components/asset-overview-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/asset/components/asset-subpage.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/asset/components/change-text.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/asset/components/edit-position-dialog.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/asset/components/market-panels.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/asset/components/market-unavailable.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/asset/components/movement-dialog.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/asset/components/position-panel.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/asset/components/price-chart.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/asset/components/remove-position-dialog.tsx`

### src/features/investimentos/asset

- [x] qualidade · [x] segurança · `src/features/investimentos/asset/history-ranges.ts`

### src/features/investimentos/belongings

- [x] qualidade · [x] segurança · `src/features/investimentos/belongings/belonging-input.test.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/belongings/belonging-input.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/belongings/belonging-placeholders.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/belongings/belongings-screen.ts`

### src/features/investimentos/belongings/components

- [x] qualidade · [x] segurança · `src/features/investimentos/belongings/components/belonging-detail-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/belongings/components/belonging-dialogs.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/belongings/components/belonging-form-fields.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/belongings/components/belonging-panels.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/belongings/components/net-worth-preview.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/belongings/components/new-belonging-screen.tsx`

### src/features/investimentos/components

- [x] qualidade · [x] segurança · `src/features/investimentos/components/belongings-card.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/class-banner.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/connection-duplicates-notice.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/duplicates-note.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/duplicates-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/fixed-income-fields.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/holdings-browser.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/holdings-filters.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/holdings-list.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/holdings-summary.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/investment-type-picker.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/listed-fields.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/new-investment-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/new-user-investments.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/performance-chart.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/portfolio-card.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/position-cards.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/position-parts.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/positions-accordion.test.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/positions-overview-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/positions-section.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/positions-table.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/risk-dialog.tsx`
- [x] qualidade · [x] segurança · `src/features/investimentos/components/world-card.tsx`

### src/features/investimentos

- [x] qualidade · [x] segurança · `src/features/investimentos/country-places.ts`

### src/features/investimentos/globe

- [x] qualidade · [x] segurança · `src/features/investimentos/globe/dots.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/globe/globe-controller.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/globe/globe-dots.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/globe/globe-drawing.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/globe/globe-labels.test.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/globe/globe-labels.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/globe/globe-projection.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/globe/globe-types.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/globe/interactive-globe.tsx`

### src/features/investimentos

- [x] qualidade · [x] segurança · `src/features/investimentos/holdings-filter.test.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/holdings-filter.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/investment-input.test.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/investment-input.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/investments-placeholders.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/investments-screen.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/performance-chart-layout.test.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/performance-chart-layout.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/performance-periods.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/position-href.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/positions-screen.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/use-closed-groups.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/use-new-investment.ts`
- [x] qualidade · [x] segurança · `src/features/investimentos/use-performance-state.ts`

### src/features/layout/components

- [x] qualidade · [x] segurança · `src/features/layout/components/edit-layout-button.tsx`
- [x] qualidade · [x] segurança · `src/features/layout/components/editable-block.tsx`
- [x] qualidade · [x] segurança · `src/features/layout/components/editable-grid.tsx`
- [x] qualidade · [x] segurança · `src/features/layout/components/editing-bar.tsx`
- [x] qualidade · [x] segurança · `src/features/layout/components/editing-grid.tsx`
- [x] qualidade · [x] segurança · `src/features/layout/components/layout-edit-bar.tsx`
- [x] qualidade · [x] segurança · `src/features/layout/components/width-handle.tsx`

### src/features/layout

- [x] qualidade · [x] segurança · `src/features/layout/grid-columns.ts`
- [x] qualidade · [x] segurança · `src/features/layout/layout-editor.test.tsx`
- [x] qualidade · [x] segurança · `src/features/layout/load-editor.ts`
- [x] qualidade · [x] segurança · `src/features/layout/model.test.ts`
- [x] qualidade · [x] segurança · `src/features/layout/model.ts`
- [x] qualidade · [x] segurança · `src/features/layout/use-screen-layout.test.tsx`
- [x] qualidade · [x] segurança · `src/features/layout/use-screen-layout.ts`

### src/features/metas/components

- [x] qualidade · [x] segurança · `src/features/metas/components/goal-card.tsx`
- [x] qualidade · [x] segurança · `src/features/metas/components/goal-detail-panels.tsx`
- [x] qualidade · [x] segurança · `src/features/metas/components/goal-detail-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/metas/components/goal-dialogs.tsx`
- [x] qualidade · [x] segurança · `src/features/metas/components/goal-fields.tsx`
- [x] qualidade · [x] segurança · `src/features/metas/components/goal-status.ts`
- [x] qualidade · [x] segurança · `src/features/metas/components/goals-overview-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/metas/components/goals-plan-block.tsx`
- [x] qualidade · [x] segurança · `src/features/metas/components/goals-summary-card.tsx`
- [x] qualidade · [x] segurança · `src/features/metas/components/goals-tip.tsx`
- [x] qualidade · [x] segurança · `src/features/metas/components/new-goal-screen.tsx`

### src/features/metas

- [x] qualidade · [x] segurança · `src/features/metas/goal-errors.test.ts`
- [x] qualidade · [x] segurança · `src/features/metas/goal-errors.ts`
- [x] qualidade · [x] segurança · `src/features/metas/goal-input.test.ts`
- [x] qualidade · [x] segurança · `src/features/metas/goal-input.ts`
- [x] qualidade · [x] segurança · `src/features/metas/goal-placeholders.ts`
- [x] qualidade · [x] segurança · `src/features/metas/goals-screen.ts`

### src/features/notificacoes/components

- [x] qualidade · [x] segurança · `src/features/notificacoes/components/notification-card.tsx`
- [x] qualidade · [x] segurança · `src/features/notificacoes/components/notification-list.tsx`
- [x] qualidade · [x] segurança · `src/features/notificacoes/components/notification-panels.tsx`
- [x] qualidade · [x] segurança · `src/features/notificacoes/components/notifications-screen.tsx`

### src/features/notificacoes

- [x] qualidade · [x] segurança · `src/features/notificacoes/notification-style.ts`
- [x] qualidade · [x] segurança · `src/features/notificacoes/notifications-screen.ts`
- [x] qualidade · [x] segurança · `src/features/notificacoes/prototype.ts`
- [x] qualidade · [x] segurança · `src/features/notificacoes/topics.ts`
- [x] qualidade · [x] segurança · `src/features/notificacoes/use-notifications.ts`

### src/features/onboarding/components

- [x] qualidade · [x] segurança · `src/features/onboarding/components/access-panel.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/bank-picker.test.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/bank-picker.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/bank-step-continue.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/bank-tile.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/connecting-steps.test.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/connecting-steps.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/connection-error.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/connection-success.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/consent-end-date.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/cpf-step.test.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/cpf-step.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/leave-onboarding.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/malvo-consent.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/malvo-screens.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/notices-screen.test.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/notices-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/onboarding/components/plan-usage.tsx`

### src/features/onboarding

- [x] qualidade · [x] segurança · `src/features/onboarding/data.ts`
- [x] qualidade · [x] segurança · `src/features/onboarding/use-notice-channels.ts`
- [x] qualidade · [x] segurança · `src/features/onboarding/use-plan-banks.ts`

### src/features/perfil-investidor

- [x] qualidade · [x] segurança · `src/features/perfil-investidor/answers.test.ts`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/answers.ts`

### src/features/perfil-investidor/components

- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/change-term.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/compare-profiles-link.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/profile-comparison.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/profile-effects.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/profile-levels.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/profile-picker.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/profile-result-view.test.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/profile-result-view.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/profile-result.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/question-continue.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/question-fields.test.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/question-fields.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/question-progress.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/question-step.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/redo-question-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/redo-result.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/require-earlier-answers.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/result-header.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/target-allocation.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/components/tween-percent.tsx`

### src/features/perfil-investidor

- [x] qualidade · [x] segurança · `src/features/perfil-investidor/investor-profile.ts`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/profile-result.mock.ts`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/use-profile-choice.ts`
- [x] qualidade · [x] segurança · `src/features/perfil-investidor/use-result-data.ts`

### src/features/perfil

- [x] qualidade · [x] segurança · `src/features/perfil/changed-fields.test.ts`
- [x] qualidade · [x] segurança · `src/features/perfil/changed-fields.ts`

### src/features/perfil/components

- [x] qualidade · [x] segurança · `src/features/perfil/components/appearance-section.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil/components/avatar-fields.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil/components/bank-connection-item.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil/components/banks-section.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil/components/data-download-status.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil/components/delete-account-screen.test.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil/components/delete-account-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil/components/disconnect-dialog.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil/components/download-data-panel.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil/components/investor-profile-section.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil/components/notifications-section.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil/components/profile-data-form.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil/components/profile-sections.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil/components/section-row.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil/components/security-section.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil/components/settings-screen.test.tsx`
- [x] qualidade · [x] segurança · `src/features/perfil/components/settings-screen.tsx`

### src/features/perfil

- [x] qualidade · [x] segurança · `src/features/perfil/profile-data-input.test.ts`
- [x] qualidade · [x] segurança · `src/features/perfil/profile-data-input.ts`
- [x] qualidade · [x] segurança · `src/features/perfil/profile-screen.ts`
- [x] qualidade · [x] segurança · `src/features/perfil/prototype.ts`
- [x] qualidade · [x] segurança · `src/features/perfil/use-data-download.ts`
- [x] qualidade · [x] segurança · `src/features/perfil/use-delete-account.ts`
- [x] qualidade · [x] segurança · `src/features/perfil/use-profile-data.ts`
- [x] qualidade · [x] segurança · `src/features/perfil/use-settings-draft.ts`

### src/features/planos/components

- [x] qualidade · [x] segurança · `src/features/planos/components/billing-panel.tsx`
- [x] qualidade · [x] segurança · `src/features/planos/components/billing-toggle.tsx`
- [x] qualidade · [x] segurança · `src/features/planos/components/change-plan-dialog.tsx`
- [x] qualidade · [x] segurança · `src/features/planos/components/plan-card.tsx`
- [x] qualidade · [x] segurança · `src/features/planos/components/plan-comparison.tsx`
- [x] qualidade · [x] segurança · `src/features/planos/components/plan-options.tsx`
- [x] qualidade · [x] segurança · `src/features/planos/components/plan-price.tsx`
- [x] qualidade · [x] segurança · `src/features/planos/components/plans-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/planos/components/usage-panel.tsx`

### src/features/planos

- [x] qualidade · [x] segurança · `src/features/planos/plans-screen.ts`
- [x] qualidade · [x] segurança · `src/features/planos/prototype-plans.json`
- [x] qualidade · [x] segurança · `src/features/planos/prototype.ts`

### src/features/projecao/components

- [x] qualidade · [x] segurança · `src/features/projecao/components/delete-planned-expense-dialog.tsx`
- [x] qualidade · [x] segurança · `src/features/projecao/components/edit-planned-expense-dialog.tsx`
- [x] qualidade · [x] segurança · `src/features/projecao/components/month-field.tsx`
- [x] qualidade · [x] segurança · `src/features/projecao/components/new-planned-expense-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/projecao/components/next-months-block.tsx`
- [x] qualidade · [x] segurança · `src/features/projecao/components/planned-expense-form.test.tsx`
- [x] qualidade · [x] segurança · `src/features/projecao/components/planned-expense-form.tsx`
- [x] qualidade · [x] segurança · `src/features/projecao/components/planned-expenses-link.tsx`
- [x] qualidade · [x] segurança · `src/features/projecao/components/planned-expenses-panel.tsx`
- [x] qualidade · [x] segurança · `src/features/projecao/components/planned-expenses-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/projecao/components/projection-bars.tsx`
- [x] qualidade · [x] segurança · `src/features/projecao/components/projection-view.tsx`
- [x] qualidade · [x] segurança · `src/features/projecao/components/suggested-expenses-panel.tsx`
- [x] qualidade · [x] segurança · `src/features/projecao/components/suggestion-prompt.tsx`

### src/features/projecao

- [x] qualidade · [x] segurança · `src/features/projecao/planned-expense-input.test.ts`
- [x] qualidade · [x] segurança · `src/features/projecao/planned-expense-input.ts`
- [x] qualidade · [x] segurança · `src/features/projecao/planned-expenses.ts`
- [x] qualidade · [x] segurança · `src/features/projecao/postponed-suggestions.ts`

### src/features/relatorio

- [x] qualidade · [x] segurança · `src/features/relatorio/chart-scale.test.ts`
- [x] qualidade · [x] segurança · `src/features/relatorio/chart-scale.ts`

### src/features/relatorio/components

- [x] qualidade · [x] segurança · `src/features/relatorio/components/balance-card.tsx`
- [x] qualidade · [x] segurança · `src/features/relatorio/components/balance-chart.tsx`
- [x] qualidade · [x] segurança · `src/features/relatorio/components/card-state.tsx`
- [x] qualidade · [x] segurança · `src/features/relatorio/components/chart-frame.tsx`
- [x] qualidade · [x] segurança · `src/features/relatorio/components/comparison-card.tsx`
- [x] qualidade · [x] segurança · `src/features/relatorio/components/export-dialogs.tsx`
- [x] qualidade · [x] segurança · `src/features/relatorio/components/export-menu.tsx`
- [x] qualidade · [x] segurança · `src/features/relatorio/components/flow-chart.tsx`
- [x] qualidade · [x] segurança · `src/features/relatorio/components/movements-card.tsx`
- [x] qualidade · [x] segurança · `src/features/relatorio/components/plan-block.tsx`
- [x] qualidade · [x] segurança · `src/features/relatorio/components/prototype-export-dialogs.tsx`
- [x] qualidade · [x] segurança · `src/features/relatorio/components/report-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/relatorio/components/timeline-days.tsx`
- [x] qualidade · [x] segurança · `src/features/relatorio/components/timeline-frame.tsx`
- [x] qualidade · [x] segurança · `src/features/relatorio/components/timeline-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/relatorio/components/timeline-totals.tsx`
- [x] qualidade · [x] segurança · `src/features/relatorio/components/totals-card.tsx`

### src/features/relatorio

- [x] qualidade · [x] segurança · `src/features/relatorio/event-labels.test.ts`
- [x] qualidade · [x] segurança · `src/features/relatorio/event-labels.ts`
- [x] qualidade · [x] segurança · `src/features/relatorio/prototype-export.ts`
- [x] qualidade · [x] segurança · `src/features/relatorio/prototype.ts`
- [x] qualidade · [x] segurança · `src/features/relatorio/report-export.test.ts`
- [x] qualidade · [x] segurança · `src/features/relatorio/report-export.ts`
- [x] qualidade · [x] segurança · `src/features/relatorio/report-placeholder.ts`
- [x] qualidade · [x] segurança · `src/features/relatorio/report-screen.ts`

### src/features/simulador/components

- [x] qualidade · [x] segurança · `src/features/simulador/components/ask-guara-card.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/components/detail-cards.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/components/goal-simulator.test.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/components/goal-simulator.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/components/premise-controls.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/components/premises-card.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/components/projection-chart.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/components/result-card.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/components/retirement-simulator.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/components/save-simulation-button.test.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/components/save-simulation-button.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/components/saved-simulations-screen.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/components/simulator-frame.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/components/simulator-nav.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/components/simulator-panel.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/components/spending-cut-simulator.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/components/turn-into-goal-button.tsx`

### src/features/simulador

- [x] qualidade · [x] segurança · `src/features/simulador/premises.test.ts`
- [x] qualidade · [x] segurança · `src/features/simulador/premises.ts`
- [x] qualidade · [x] segurança · `src/features/simulador/prototype.json`
- [x] qualidade · [x] segurança · `src/features/simulador/prototype.ts`
- [x] qualidade · [x] segurança · `src/features/simulador/saved-simulations.ts`
- [x] qualidade · [x] segurança · `src/features/simulador/simulator-screen.test.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/simulator-screen.ts`
- [x] qualidade · [x] segurança · `src/features/simulador/simulators.ts`
- [x] qualidade · [x] segurança · `src/features/simulador/use-saved-simulation-list.test.tsx`
- [x] qualidade · [x] segurança · `src/features/simulador/use-saved-simulation-list.ts`

### src/hooks

- [x] qualidade · [x] segurança · `src/hooks/use-active-indicator.ts`
- [x] qualidade · [x] segurança · `src/hooks/use-current-user.ts`
- [x] qualidade · [x] segurança · `src/hooks/use-debounced-value.ts`
- [x] qualidade · [x] segurança · `src/hooks/use-dismiss.ts`
- [x] qualidade · [x] segurança · `src/hooks/use-escape.ts`
- [x] qualidade · [x] segurança · `src/hooks/use-hydrated.ts`
- [x] qualidade · [x] segurança · `src/hooks/use-market-assets.ts`
- [x] qualidade · [x] segurança · `src/hooks/use-media-query.ts`
- [x] qualidade · [x] segurança · `src/hooks/use-prototype-state.ts`
- [x] qualidade · [x] segurança · `src/hooks/use-retry-failed-queries.ts`
- [x] qualidade · [x] segurança · `src/hooks/use-tween.ts`

### src/lib

- [x] qualidade · [x] segurança · `src/lib/account-api.ts`

### src/lib/api-contract

- [x] qualidade · [x] segurança · `src/lib/api-contract/types.gen.ts`
- [x] qualidade · [x] segurança · `src/lib/api-contract/zod.gen.ts`

### src/lib

- [x] qualidade · [x] segurança · `src/lib/api-query.test.ts`
- [x] qualidade · [x] segurança · `src/lib/api-query.ts`
- [x] qualidade · [x] segurança · `src/lib/api.test.ts`
- [x] qualidade · [x] segurança · `src/lib/api.ts`
- [x] qualidade · [x] segurança · `src/lib/asset-classes.ts`
- [x] qualidade · [x] segurança · `src/lib/banks.ts`
- [x] qualidade · [x] segurança · `src/lib/bar-width.test.ts`
- [x] qualidade · [x] segurança · `src/lib/bar-width.ts`
- [x] qualidade · [x] segurança · `src/lib/cpf.test.ts`
- [x] qualidade · [x] segurança · `src/lib/cpf.ts`
- [x] qualidade · [x] segurança · `src/lib/email.ts`
- [x] qualidade · [x] segurança · `src/lib/env.ts`
- [x] qualidade · [x] segurança · `src/lib/file-exports.ts`

### src/lib/format

- [x] qualidade · [x] segurança · `src/lib/format/currency.test.ts`
- [x] qualidade · [x] segurança · `src/lib/format/currency.ts`
- [x] qualidade · [x] segurança · `src/lib/format/date.test.ts`
- [x] qualidade · [x] segurança · `src/lib/format/date.ts`
- [x] qualidade · [x] segurança · `src/lib/format/empty.ts`
- [x] qualidade · [x] segurança · `src/lib/format/index.ts`

### src/lib

- [x] qualidade · [x] segurança · `src/lib/greeting.test.ts`
- [x] qualidade · [x] segurança · `src/lib/greeting.ts`
- [x] qualidade · [x] segurança · `src/lib/guara.ts`
- [x] qualidade · [x] segurança · `src/lib/market.test.ts`
- [x] qualidade · [x] segurança · `src/lib/market.ts`
- [x] qualidade · [x] segurança · `src/lib/merge-days.test.ts`
- [x] qualidade · [x] segurança · `src/lib/merge-days.ts`
- [x] qualidade · [x] segurança · `src/lib/money-input.test.ts`
- [x] qualidade · [x] segurança · `src/lib/money-input.ts`
- [x] qualidade · [x] segurança · `src/lib/months.test.ts`
- [x] qualidade · [x] segurança · `src/lib/months.ts`
- [x] qualidade · [x] segurança · `src/lib/navigation.test.ts`
- [x] qualidade · [x] segurança · `src/lib/navigation.ts`
- [x] qualidade · [x] segurança · `src/lib/notification-settings.ts`
- [x] qualidade · [x] segurança · `src/lib/password.test.ts`
- [x] qualidade · [x] segurança · `src/lib/password.ts`
- [x] qualidade · [x] segurança · `src/lib/phone.test.ts`
- [x] qualidade · [x] segurança · `src/lib/phone.ts`
- [x] qualidade · [x] segurança · `src/lib/query-persist.test.ts`
- [x] qualidade · [x] segurança · `src/lib/query-persist.ts`
- [x] qualidade · [x] segurança · `src/lib/reduced-motion.ts`
- [x] qualidade · [x] segurança · `src/lib/rem.ts`
- [x] qualidade · [x] segurança · `src/lib/security-headers.test.ts`
- [x] qualidade · [x] segurança · `src/lib/security-headers.ts`
- [x] qualidade · [x] segurança · `src/lib/session.tsx`
- [x] qualidade · [x] segurança · `src/lib/supabase.test.ts`
- [x] qualidade · [x] segurança · `src/lib/supabase.ts`
- [x] qualidade · [x] segurança · `src/lib/text-search.ts`
- [x] qualidade · [x] segurança · `src/lib/text.ts`
- [x] qualidade · [x] segurança · `src/lib/utils.ts`
- [x] qualidade · [x] segurança · `src/lib/uuid.ts`

### src

- [x] qualidade · [x] segurança · `src/proxy.ts`

### src/stores

- [x] qualidade · [x] segurança · `src/stores/auth-flow.ts`
- [x] qualidade · [x] segurança · `src/stores/chat-panel.ts`
- [x] qualidade · [x] segurança · `src/stores/goal-draft.ts`
- [x] qualidade · [x] segurança · `src/stores/onboarding-banks.ts`
- [x] qualidade · [x] segurança · `src/stores/privacy.ts`
- [x] qualidade · [x] segurança · `src/stores/profile-answers.ts`
- [x] qualidade · [x] segurança · `src/stores/saved-simulations.test.ts`
- [x] qualidade · [x] segurança · `src/stores/saved-simulations.ts`
- [x] qualidade · [x] segurança · `src/stores/settings.ts`
- [x] qualidade · [x] segurança · `src/stores/spending-month.ts`

### src/types

- [x] qualidade · [x] segurança · `src/types/index.ts`

### raiz

- [x] qualidade · [x] segurança · `tsconfig.json`
- [x] qualidade · [x] segurança · `vercel.json`
- [x] qualidade · [x] segurança · `vitest.config.ts`
- [x] qualidade · [x] segurança · `vitest.setup.ts`
