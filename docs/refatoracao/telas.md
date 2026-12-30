# Telas na linha de base (`4a72c7a`)

> Levantamento da linha de base, da Fase 1: o que cada tela pedia e calculava. O estado final, com um hook e uma
> rota por tela, está em `docs/contexto/05-fluxos-de-dados.md`, e o antes e depois em [relatorio.md](relatorio.md).

## W1: rotas de `src/app` (páginas, telas e layout)

Páginas relativas a `src/app/(app)/`; features, a `src/features/`. O detalhe campo a campo de Início, Gastos, Tetos, Assinaturas, Metas e Notificações também está em `W3-telas.md`; aqui o foco é a rota e o que ela consome.
Todas as telas do app ainda somam as chamadas do layout: `/v1/me`, `/v1/me/plan`, `/v1/accounts`, `/v1/notifications/unread-count` (`usuario/live.tsx:useUser`), as conversas do painel e o pré-carregamento de **todos** os endereços das abas (`prefetch`).

## Telas com API

### `/` Início

- **Arquivos:** `page.tsx`, `inicio-screen.tsx`, `inicio/live.ts` (lidos em HEAD)
- **Endpoints:** `/v1/dashboard`, `/v1/insights/spending/daily?month=`, `/v1/insights/spending/monthly?months=12`, `/v1/insights/spending?month=`, `/v1/budgets/summary`, `/v1/transactions?limit=5`, `/v1/anomalies?status=pending`, `/v1/subscriptions?status=active`, `/v1/investments/allocation`, `/v1/goals`, `/v1/categories`, `/v1/me`; `GET/PUT /v1/me/layouts/home`
- **Contas no front:** `buildCashFlow` e `buildYearCashFlow` (acumulados e previsão), `buildSummary`/`versus` (variações), `buildPending` (junta e ordena pendências), `buildOverview` (totais e %), `buildCategoryBudgets` (cruza gasto e teto), `buildRecent` (categoria e fora do padrão); `inicio-screen.tsx:45-65` (data, mês, plural)
- **Destino:** `GET /v1/screens/home` (em andamento)

### `/gastos`

- **Arquivos:** `gastos/page.tsx`, `gastos/gastos-screen.tsx`, `gastos/live.ts`, `gastos/layout.ts`, `projecao/api.ts`, `gastos/components/*`
- **Endpoints:** `/v1/insights/spending/daily?month=` (mês e 3 anteriores), `/v1/insights/spending/monthly?months=12..24`, `/v1/insights/spending?month=`, `/v1/budgets/summary(?month=)`, `/v1/transactions?limit=8` ou `?from&to`, `/v1/anomalies?status=pending`, `/v1/accounts`, `/v1/categories`, `/v1/planned-expenses` (lista, projeção, sugestões); `GET/PUT /v1/me/layouts/spending`
- **Contas no front (`gastos/live.ts`):** `cumulative` (acumulado diário), `buildPace` (mesmo dia do mês anterior), `buildMonthly` (média dos meses fechados e previsão por gasto diário), `buildWeekday` (média por dia da semana em 3 meses), `buildCategories` (ordem, 5 maiores, "outros", %), `buildTetos` (status e marcos), `buildLedger` (junta conta, categoria e anomalia), `paceFooter`/`monthsFooter`/`weekdayFooter` (diferenças), `toGastosView` (contagem, bancos distintos)
- **Na tela:** `gastos-screen.tsx:95-131` (mês mostrado, futuro/fechado, 24 opções); `category-breakdown.tsx` (total e % de "outros")
- **Destino:** `GET /v1/screens/spending?month=`

### `/gastos/lancamentos`

- **Arquivos:** `gastos/lancamentos/page.tsx`, `gastos/live-lancamentos.ts`
- **Endpoints:** `/v1/transactions?from&to&limit=100&cursor=`, `/v1/insights/spending?month=`, `/v1/accounts`, `/v1/categories`, `/v1/anomalies?status=pending`
- **Contas:** `toLancamentos` (soma a contagem, 5 maiores categorias, "outros", bancos distintos); `live-ledger.ts:toTransactionDays` (agrupa e soma por dia: com paginação, o total do último dia carregado sai parcial)
- **Falta na API:** `categoryName`, `accountLabel`, `unusual` por lançamento e total por dia

### `/gastos/lancamentos/[id]`

- **Endpoints:** `/v1/transactions/:id`, `/v1/accounts`, `/v1/categories`, `/v1/anomalies`, `/v1/budgets/summary`; `PATCH /v1/transactions/:id`, `PATCH /v1/anomalies/:id`
- **Contas:** `live-ledger.ts:toTransactionDetail` (junta as 5 respostas)

### `/gastos/categorias/[categoria]`

- **Endpoints:** `/v1/insights/spending/categories/:id`, `/v1/insights/spending?month=`, `/v1/budgets/summary`, `/v1/accounts`, `/v1/categories`, `/v1/anomalies?status=pending`
- **Contas:** `live-ledger.ts:toCategoryLedger` (% por subcategoria, contagem por subcategoria só nos lançamentos carregados, valor de cada aviso do teto)

### `/gastos/futuros` e `/gastos/futuros/novo`

- **Arquivos:** `gastos/futuros/**/page.tsx`, `projecao/*`
- **Endpoints:** `/v1/planned-expenses` (CRUD), projeção, sugestões; `/v1/categories`
- **Contas:** nenhuma de valor nas páginas (textos em `projecao/format.ts`)

### `/alertas`, `/alertas/tetos`, `/alertas/precos`

- **Arquivos:** `alertas/alertas-screen.tsx`, `alertas/tetos/page.tsx`, `alertas/precos/page.tsx`, `alertas/live.ts`, `gastos/live-tetos.ts`
- **Endpoints:** `/v1/budgets/summary`, `/v1/price-alerts`, `/v1/notifications?limit=20`; tetos também `/v1/insights/spending?month=` (6 meses, 6 chamadas)
- **Contas:** `alertas/live.ts:toPriceAlert` (progresso = 100 − distância, "Faltam x%"), `toAlertasView`/`toAlertHistory` (filtra ativos e tipos de aviso; das 20 últimas notificações, pode sobrar pouco histórico), `live-tetos.ts:toTetosView` (status por faixa 70/100, falta/acima, 80% do teto, totais, histórico de 6 meses, tetos estourados por mês **com o limite de hoje**); `alertas-screen.tsx:78-100` (estado e contagens)
- **Falta na API:** `progressPct`, `remainingCents`, `status` e `history[]` no resumo de tetos; `GET /v1/notifications?types=`

### `/alertas/tetos/[id]` e `/alertas/precos/[id]`

- **Endpoints:** os dos tetos + `/v1/insights/spending/categories/:id`; `/v1/price-alerts/:id` e `/v1/market/assets/:symbol/history?range=1mo`
- **Contas:** `alertas/live.ts:toPriceAlertDetail` (últimos 30 fechamentos, mínima, máxima, distância em reais, faixa do eixo); `teto-screen.tsx` acha o teto na lista
- **`/editar`:** só protótipo (404 com id real)
- **`/alertas/novo-preco`:** `/v1/market/assets?q=`, `/v1/market/assets/:symbol`, `POST /v1/price-alerts`. **`/alertas/novo-teto`:** formulário do protótipo (`TetoFormPage`, sem chamada à API)

### `/assinaturas`, `/assinaturas/calendario`, `/assinaturas/[id]`

- **Arquivos:** `assinaturas/assinaturas-screen.tsx`, `assinaturas/live.ts`
- **Endpoints:** `/v1/subscriptions?status=active`, `/v1/accounts`, `/v1/categories`; detalhe: `/v1/transactions?q=&from=&direction=debit&limit=100`; `PATCH/DELETE /v1/subscriptions/:id`
- **Contas (`assinaturas/live.ts`):** `chargesIn` (em que mês/dia cobra), `calendarMonth` (dias e total do mês), `calendarNote` (soma por quinzena), `buildTip` (maior aumento, custo no ano), `toAssinaturasView` (ordem, anual = mensal × 12, média), `chargesOf` (acha as cobranças pelo **nome** no texto do lançamento), `toSubscriptionDetail` (6 meses, próximo previsto, total)
- **Falta na API:** `GET /v1/subscriptions/calendar?month=` e `GET /v1/subscriptions/:id` com `charges[]`, `last6MonthsCents`, `yearlyCents`

### `/investimentos`

- **Arquivos:** `investimentos/investimentos-screen.tsx`, `investimentos/live.ts`, `investimentos/performance.ts`
- **Endpoints:** `/v1/investments/summary`, `/v1/investments/evolution?period=`, `/v1/investments/positions?groupBy=class`, `/v1/belongings`, `/v1/price-alerts`, `/v1/investor-profile`, `/v1/investments/allocation`, `/v1/dashboard` (só pela variação do mês)
- **Contas (`investimentos/live.ts`):** `toInvestimentosView` (8 maiores posições, "outras" com soma e %, exposição por país, valor dos bens por subtração, % da variação do mês, média mensal de aportes, data mais recente), `toPerformance` (último ponto de cada mês), `alocacao/live.ts:toAllocation` (distância em centavos até o alvo, ordem das classes fora do alvo)
- **Destino:** `GET /v1/screens/investments`

### `/investimentos/posicoes`

- **Endpoints:** `/v1/investments/positions?groupBy=class`; `PATCH /v1/investments/positions/:id` (risco)
- **Contas:** `posicoes.ts:toHoldings` (total, soma e contagem por origem, data mais recente); `posicoes-screen.tsx:45,68` (texto vira largura)

### `/investimentos/[ativo]`, `/detalhes`, `/eventos`, `/grafico`

- **Endpoints:** `/v1/investments/positions/:id`, `/v1/market/assets/:symbol`, `/v1/market/assets/:symbol/history?range=`; `POST …/movements`, `PATCH/DELETE` da posição
- **Contas (`ativo/live.ts`):** `toMarketView` (posição na faixa de 52 semanas), `periodStats` (variação, máxima, mínima), `toHistoryPoints` (÷ 100), `perShare`; `ativo/facts.ts:rateText`; `grafico-screen.tsx:89-92` (casa o período com o CDI)

### `/investimentos/novo`, `/duplicidade`, `/bens/*`

- **Endpoints:** `/v1/market/assets`, `POST /v1/investments/positions`; `/v1/investments/duplicates`, `POST …/keep-separate`, `DELETE …/positions/:id`; `/v1/belongings(/:id)`, `/v1/investments/summary`
- **Contas:** `bens/live.ts:toBelongingView` (% quitado e parte do patrimônio); `bem-screen.tsx:139-153` (diff do PATCH); `duplicates.ts` só formata

### `/investimentos/alocacao` e `/alocacao/perfis`

- **Endpoints:** `/v1/investments/allocation`, `/v1/investor-profile`, `/v1/investor-profile/questionnaire`
- **Contas:** `alocacao/live.ts:toAllocation`; `useProfileTargets` (alvo ausente vira 0)

### `/metas`, `/metas/[id]`, `/metas/nova`

- **Endpoints:** `/v1/goals(/:id)`, `/v1/investments/positions`, `/v1/insights/spending/monthly?months=12`, `/v1/me/plan`; `POST/PATCH/DELETE /v1/goals`
- **Contas:** `metas/live.ts:toMetasView` (soma guardada, soma por mês, meta mais próxima, concluídas), `statusOf`, `whereOf` (nomes das posições), `toGoalDetail`; `metas-screen.tsx:144-147` (limite do plano), `meta-screen.tsx:113-124` (marcos), `nova/page.tsx:26-89` (prévia)
- **Falta na API:** `summary` e `limit` em `/v1/goals`, `positions[{name, valueCents}]` na meta, `POST /v1/goals/preview`

### `/relatorio` e `/relatorio/linha-do-tempo`

- **Arquivos:** `relatorio/relatorio-screen.tsx`, `relatorio/live.ts`, `relatorio/export-live.ts`, `relatorio/components/timeline-screen.tsx`
- **Endpoints:** `/v1/dashboard`, `/v1/insights/spending/daily?month=` (2), `/v1/insights/spending/monthly?months=12`, `/v1/insights/spending?month=` (um por mês do período, até 12), `/v1/transactions?from=`, `/v1/accounts`, `/v1/categories`, `/v1/anomalies?status=pending`; `/v1/reports/exports(/:id, /download)`
- **Contas (`relatorio/live.ts`, a maior concentração):** `toReportView` (entrou/saiu/sobrou, saldo reconstruído de trás para a frente, projeção linear, semanas, período mais caro, comparação até o mesmo dia, categorias contra a média), `breakdownOf` (4 maiores e "Outros"), `eventsOf` (maiores entradas e saída), `change` (faixa de 3% = "igual"), `toTimelineDays` (filtra tipo e anomalia no front). O ranking dos 5 maiores lançamentos e o gasto por categoria de 7 dias usam só a página carregada de `/v1/transactions`
- **Destino:** `GET /v1/screens/report?period=` e filtros `kind`/`unusual` em `/v1/transactions`

### `/simulador`, `/objetivo`, `/corte`, `/salvas`

- **Endpoints:** `/v1/simulations/defaults`, `/v1/simulations/spending-suggestions`, `/v1/insights/spending/monthly?months=12`, `/v1/investor-profile`, `/v1/belongings`, `/v1/goals`, `/v1/simulations` (CRUD)
- **Contas (`simulador/live.ts`):** `toSimulatorContext` (sobra média de 3 meses, soma dos imóveis, reserva achada pelo **nome** da meta com `/reserva/i`, taxa por perfil fixa no código, soma dos cortes), `toSavedFromApi` (monta o resumo a partir de `input`/`result` livres); as simulações em si rodam no navegador
- **Destino:** tudo em `/v1/simulations/defaults`

### `/conversas`, `/conversas/[id]`, `/conversas/historico`

- **Endpoints:** `/v1/chat/conversations(/:id, /messages)`, `/v1/chat/search`, `POST …/messages` (streaming)
- **Contas:** `conversas/format.ts:groupConversations` (agrupa por data; apresentação, pode ficar)

### `/perfil`, `/perfil/editar`, `/perfil/senha`, `/perfil/investidor(/resultado)`, `/configuracoes`

- **Endpoints:** `/v1/me`, `/v1/me/cpf`, `/v1/me/plan`, `/v1/me/plan/billing-period`, `/v1/accounts`, `/v1/investor-profile(/questionnaire, /preview)`; Supabase Auth (senha)
- **Contas:** `usuario/live.tsx:useUser` (iniciais, bancos distintos, resumo do limite)
- **Sem API ainda:** bancos conectados em `/perfil` (`sections.tsx:BanksFields`), canais de aviso em `/configuracoes` (a API já tem `notification-settings`)

### Entrada e onboarding (`src/app/(onboarding)/`)

- **Rotas:** `/boas-vindas(/criar, /codigo)`, `/entrar(/email, /codigo, /esqueci, /nova-senha)`, `/onboarding/cpf`, `/perfil(/[pergunta], /resultado)`, `/plano`, `/avisos`, `/termos`, `/privacidade`
- **Endpoints:** `/v1/auth/email-status`, `/v1/auth/login`, `/v1/me`, `/v1/me/cpf`, `/v1/me/plan`, `/v1/investor-profile/*`, `/v1/onboarding`, `/v1/health`; Supabase Auth
- **Contas:** nenhuma de valor (questionário e pontuação vêm da API)

## Telas só com dados de exemplo (mesmo com login)

| Rota                                                     | Arquivo                                         | API que já existe                           |
| -------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------- |
| `/notificacoes`                                          | `notificacoes/page.tsx`, `notificacoes/data.ts` | `/v1/notifications`, `read-all`, `:id/read` |
| `/perfil/planos`                                         | `perfil/planos/page.tsx`, `perfil/planos.ts`    | `/v1/plans`, `/v1/me/plan`                  |
| `/perfil/editar/email`                                   | `perfil/editar/email/page.tsx`                  | Supabase Auth                               |
| `/perfil/excluir-conta`                                  | `perfil/excluir-conta/page.tsx`                 | `DELETE /v1/me`                             |
| `/alertas/novo-teto`, `/alertas/tetos/[id]/editar`       | `gastos/components/teto-form-page.tsx`          | `POST/PATCH /v1/budgets`                    |
| `/alertas/precos/[id]/editar`                            | `alertas/components/price-alert-form-page.tsx`  | `PATCH /v1/price-alerts/:id`                |
| `/perfil/bancos/[banco]/renovar`, `/onboarding/bancos/*` | páginas e `stores/onboarding-banks.ts`          | Open Finance ainda simulado                 |
| `/desbloqueio`                                           | `desbloqueio/page.tsx`                          | nenhuma (nenhum link aponta para ela)       |

`/previa/[estado]/[[...rota]]` só redesenha Relatório e Alertas nos estados do protótipo.

## W2: telas de acesso, onboarding, perfil, configurações e chat

Caminhos de feature relativos a `src/features/`; páginas, a `src/app/(app)/` ou `src/app/(onboarding)/`.
"Falta na API" é o que a resposta precisa ganhar para o front só desenhar. **Fixo** = dado de exemplo mostrado também com login real.

## Transversal (todas as telas logadas)

- **Arquivos:** `acesso/session.tsx`, `acesso/components/session-gate.tsx`, `usuario/live.tsx`, `usuario/data.ts`, `perfil/api.ts`
- **Endpoints:** `GET /v1/me/plan`, `GET /v1/health` (fetch direto), `GET /v1/me`, `GET /v1/accounts`, `GET /v1/notifications/unread-count`; Supabase `getSession`

| Cálculo no front                                                                      | Onde                            | Falta na API                                               |
| ------------------------------------------------------------------------------------- | ------------------------------- | ---------------------------------------------------------- |
| Situação da conta (sem plano → onboarding, com plano → app)                           | `acesso/session.tsx:93-134`     | nada (`plan: null` já diz)                                 |
| Bancos conectados = nomes de banco diferentes nas contas, contra o limite de conexões | `usuario/live.tsx:59-70`        | `usage.bankConnections {used, limit}` em `GET /v1/me/plan` |
| Primeiro nome e iniciais                                                              | `usuario/live.tsx:22-27, 62-64` | `firstName`, `initials` em `GET /v1/me` (opcional)         |

## Acesso

| Rota                                    | Arquivos                                                 | Endpoints                                                                                        | Tratamento no front                                                                    |
| --------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| `/boas-vindas`                          | `acesso/components/social-buttons.tsx`, `auth-parts.tsx` | Supabase OAuth                                                                                   | nada                                                                                   |
| `/boas-vindas/criar`                    | `signup-form.tsx`, `fields.tsx`, `auth.ts`               | `POST /v1/auth/email-status`, Supabase `signUp`                                                  | validação de e-mail, CPF e celular; aviso de como a conta já entra (`signInHintFor`)   |
| `/boas-vindas/codigo`, `/entrar/codigo` | `code-form.tsx`, `auth.ts`                               | Supabase `verifyOtp`/`resend`; `PATCH /v1/me` (nome), `PATCH /v1/me` (celular), `PUT /v1/me/cpf` | contador de tentativas inventado (`code-form.tsx:67,133`); três gravações em sequência |
| `/entrar`                               | `login-form.tsx` (SignInOptions)                         | Supabase OAuth                                                                                   | nada                                                                                   |
| `/entrar/email`                         | `login-form.tsx` (LoginForm)                             | `POST /v1/auth/login` + Supabase `setSession`                                                    | erro → mensagem (`auth.ts:126-168`)                                                    |
| `/entrar/esqueci`                       | `password-forms.tsx` (ForgotPasswordForm)                | Supabase                                                                                         | validação de e-mail                                                                    |
| `/entrar/nova-senha`                    | `password-forms.tsx` (NewPasswordForm)                   | Supabase `updateUser`                                                                            | regra da senha e confirmação                                                           |
| `/termos`, `/privacidade`               | `legal-page.tsx`                                         | nenhum                                                                                           | texto fixo                                                                             |
| `/desbloqueio`                          | página                                                   | nenhum                                                                                           | **protótipo**, não apagar                                                              |

## Onboarding

| Rota                                                             | Arquivos                                                                                  | Endpoints                                                                         | Tratamento no front                                                                                                      |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `/onboarding/cpf`                                                | `onboarding/components/cpf-step.tsx`                                                      | `GET/PATCH /v1/me`, `PUT /v1/me/cpf`                                              | decide quais campos faltam (`34-49`)                                                                                     |
| `/onboarding/plano`                                              | `plan-step.tsx`, `perfil/planos.ts`                                                       | `POST /v1/me/plan`, `GET /v1/me`                                                  | preço, economia, recursos e limites do catálogo **fixo**; `GET /v1/plans` já devolve                                     |
| `/onboarding/bancos`                                             | `bank-picker.tsx`, `hooks.ts`, `data.ts`                                                  | `GET /v1/me/plan`                                                                 | bancos acima do limite (`bank-picker.tsx:16-20`); lista de bancos e conexão **simuladas**                                |
| `/onboarding/bancos/[banco]`, `/conectando`, `/sucesso`, `/erro` | `malvo-consent.tsx`, `connecting-steps.tsx`, `malvo-screens.tsx`, `duplicates-notice.tsx` | `GET /v1/investments/duplicates` (só no sucesso)                                  | conexão **simulada**; o que foi importado é **fixo**. Falta na API: rotas de conexão                                     |
| `/onboarding/perfil`, `/onboarding/perfil/[1..6]`                | `profile-question.tsx`, `question-step.tsx`, `questionnaire.ts`                           | `GET /v1/investor-profile/questionnaire`                                          | respostas por índice da opção → id (`toAnswerBody`), conferência de todas respondidas (`questionnaire.ts:87-99`)         |
| `/onboarding/perfil/resultado`                                   | `profile-result.tsx`, `questionnaire.ts`                                                  | `questionnaire`, `POST /v1/investor-profile/preview`, `POST /v1/investor-profile` | ver tabela abaixo                                                                                                        |
| `/onboarding/avisos`                                             | `notices-screen.tsx`, `permission-alert.tsx`                                              | nenhum                                                                            | as escolhas **não são salvas**; já existem `GET/PATCH /v1/me/notification-settings` e `PATCH /v1/onboarding/steps/:step` |

Resultado do perfil (também usado em `/perfil/investidor/resultado`):

| Cálculo no front                                                        | Onde                                                                   | Falta na API                                                                |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Parcela de risco do perfil (soma das classes que não são renda fixa)    | `onboarding/questionnaire.ts` riskShare; `profile-result.tsx:176, 200` | `riskPct` em cada perfil                                                    |
| Diferença por classe entre o indicado e o escolhido, "mais/menos risco" | `profile-result.tsx:306-307, 422, 558`                                 | no preview, por perfil: `deltaPct` por classe e `riskDirection`             |
| Resumo das respostas                                                    | `questionnaire.ts` answersSummary                                      | `answersSummary[{label, short}]` no preview e em `GET /v1/investor-profile` |
| Ordem e cor das classes; alvo ausente vira 0                            | `questionnaire.ts:98-125`                                              | alocação na ordem de exibição (cor fica no front)                           |

## Perfil e configurações

### `/perfil`

- **Arquivos:** `perfil/components/profile-data-form.tsx`, `sections.tsx`, `edit-profile.tsx`, `cpf-readonly.tsx`, `disconnect-dialog.tsx`, `perfil/data.ts`
- **Endpoints:** `GET /v1/me`, `PATCH /v1/me` (duas vezes: nome e celular)
- **Tratamento:** celular com máscara ↔ dígitos.
- **Fixo:** perfil de investidor "Moderado · 23 set 2026" (`sections.tsx:33-49`; use `GET /v1/investor-profile`); bancos, contagem e validade (`172-225`; falta `GET /v1/connections`); desconectar banco (`disconnect-dialog.tsx:33`; falta `DELETE /v1/connections/:id`); aparelhos com acesso (`369-388`; não há sessões na API); "Sair de todos os aparelhos" e "Baixar meus dados" sem ação (`395-402`).

### `/perfil/planos`

- **Arquivos:** `perfil/components/plan-parts.tsx`, `billing.tsx`, `perfil/planos.ts`
- **Endpoints:** `GET /v1/me/plan` (só o período contratado), `PUT /v1/me/plan/billing-period`

| Cálculo no front                                          | Onde                                            | Já existe na API                                                                                               |
| --------------------------------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Preço por mês do anual, economia, total                   | `billing.tsx:67-68, 93-100`, `planos.ts:95-103` | `pricing.annual {perMonthCents, savingsCents, totalCents, discountPercent}`                                    |
| Plano atual, uso de bancos e perguntas, data de renovação | `plan-parts.tsx:14, 79-113` (**fixo**)          | `GET /v1/me/plan`: `plan`, `usage.aiQuestions`, `subscription.currentPeriodEnd`; falta `usage.bankConnections` |
| Comparação de recursos                                    | `planos.ts:138-259` (**fixo**)                  | `GET /v1/plans`: `limits`                                                                                      |

### Demais

| Rota                             | Arquivos                                                                      | Endpoints                                    | Tratamento no front                                                                                                                                                                           |
| -------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/perfil/editar`                 | página                                                                        | nenhum                                       | redireciona                                                                                                                                                                                   |
| `/perfil/editar/email`           | página                                                                        | nenhum                                       | e-mail **fixo**; não troca nada                                                                                                                                                               |
| `/perfil/senha`                  | `password-form.tsx`                                                           | Supabase `updateUser`                        | regra da senha (duplicada de `/entrar/nova-senha`)                                                                                                                                            |
| `/perfil/investidor`             | `redo-question.tsx`, `profile-today.tsx`, `redo-parts.tsx`                    | `GET /v1/investor-profile`, `/questionnaire` | lê `searchParams` (rota dinâmica); níveis de risco                                                                                                                                            |
| `/perfil/investidor/resultado`   | `redo-result.tsx`                                                             | `preview`, `POST /v1/investor-profile`       | os mesmos do resultado do onboarding                                                                                                                                                          |
| `/perfil/excluir-conta`          | página                                                                        | nenhum                                       | **não exclui**: só leva a `/boas-vindas`; textos fixos ("Nubank e Itaú", "plano Completo"). A API já tem `DELETE /v1/me`                                                                      |
| `/perfil/bancos/[banco]/renovar` | página                                                                        | nenhum                                       | **fixo**, protótipo                                                                                                                                                                           |
| `/configuracoes`                 | `settings-screen.tsx`, `sections.tsx` (NotificationsFields, AppearanceFields) | nenhum (localStorage)                        | avisos deveriam usar `GET/PATCH /v1/me/notification-settings` (`pushEnabled`, `emailEnabled`, `budgetAlertsEnabled`, `priceAlertsEnabled`, `unusualSpendingAlertsEnabled`); aparência é local |

## Chat: `/conversas`, `/conversas/[id]`, `/conversas/historico` e o painel lateral

- **Arquivos:** `conversas/*` (api, stream, sse, format, components), `src/components/layout/chat-panel.tsx` e afins
- **Endpoints:** `GET/POST /v1/chat/conversations`, `GET/PATCH/DELETE /v1/chat/conversations/:id`, `GET/POST /v1/chat/conversations/:id/messages` (POST em SSE), `GET /v1/chat/search`; `GET /v1/chat/usage` existe na API

| Cálculo no front                                                  | Onde                                       | Falta na API                                    |
| ----------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------- |
| Agrupa conversas por período (hoje, ontem, 7 dias, mês)           | `conversas/format.ts:19-38`                | `group {key, label}` por conversa               |
| Rótulos de data da lista e do cabeçalho                           | `format.ts:41-56`                          | `whenLabel`, `startedLabel`                     |
| Nome da tool em português                                         | `format.ts:59-74`                          | `label` no evento `tool` e no bloco `tool_call` |
| Inverte cada página de mensagens                                  | `api.ts:137-138`                           | página já em ordem de leitura                   |
| Tira mensagens repetidas ao juntar a resposta gravada com a lista | `api.ts` prependMessages                   | nada (junção de cache)                          |
| Destaque « » do trecho da busca e leitura do Markdown             | `conversation-search.tsx`, `rich-text.tsx` | nada (visual)                                   |

## W3: telas de Início, Gastos, Tetos, Assinaturas, Metas e Notificações

Caminhos de feature relativos a `src/features/`; páginas, a `src/app/(app)/`.
"Falta na API" é o que cada resposta precisa ganhar para o front só formatar e desenhar.
Escala de eixo, cor, rótulo e texto de acessibilidade ficam no front.

Regra que vale para tudo: no plano **Básico**, `/v1/insights/spending`, `/daily` e `/categories/:id` respondem 403 (`PLAN_LIMIT_REACHED`) para qualquer mês anterior ao atual (`insights.controller.ts:54,69,98`). O histórico novo deve vir recortado pelo plano, com `null` no que não é mostrado, e não como erro.

## `/` Início

- **Arquivos:** `page.tsx`, `inicio-screen.tsx`, `inicio/live.ts`, `inicio/layout.ts`, `inicio/components/*`, `layout/*`
- **Endpoints (12):** `/v1/dashboard`, `/v1/insights/spending/daily?month=`, `/v1/insights/spending/monthly?months=12`, `/v1/insights/spending?month=`, `/v1/budgets/summary`, `/v1/transactions?limit=5`, `/v1/anomalies?status=pending`, `/v1/subscriptions?status=active`, `/v1/investments/allocation`, `/v1/goals`, `/v1/categories`, `/v1/me`; mais `GET/PUT /v1/me/layouts/home`

| Cálculo no front                                                                        | Onde                                          | Lê                                  | Falta na API (`/v1/dashboard`)                                                                                                                                           |
| --------------------------------------------------------------------------------------- | --------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Entradas e saídas acumuladas por dia, previsão (máximo entre projetado e gasto) e sobra | `inicio/live.ts:235-267` buildCashFlow        | daily, dashboard                    | `cashFlowMonth {daysInMonth, throughDay, days[{day, incomeAccCents, spentAccCents}], projectedSpentCents, balanceCents}`. Hoje a projeção só existe se houver teto total |
| Acumulado do ano (mês sem histórico vira 0)                                             | `inicio/live.ts:273-304` buildYearCashFlow    | monthly                             | `cashFlowYear {fromMonth, months[{month, incomeAccCents, spentAccCents}], balanceCents}`                                                                                 |
| Variação contra o mês anterior inteiro                                                  | `inicio/live.ts:306-350` versus, buildSummary | monthly                             | `monthSummary {incomeCents, spentCents, balanceCents, previousSameDay{…}, incomeChangePct, spentChangePct, balanceDiffCents}`                                            |
| Quantidade de bancos                                                                    | `inicio/live.ts:312-319`                      | dashboard.accounts                  | `accounts.institutionCount`                                                                                                                                              |
| "Precisa de você": junta, ordena e conta                                                | `inicio/live.ts:365-428` buildPending         | anomalies, budgets, subscriptions   | `pending {count, items[{type, id, transactionId?, amountCents, usedPct?, remainingCents?, reasons?, occurredAt?, nextChargeOn?}]}` já em ordem e com prazo de validade   |
| % da variação dos investimentos                                                         | `inicio/live.ts:468-472` buildOverview        | dashboard.netWorth                  | `netWorth.investmentsMonthChangePct`                                                                                                                                     |
| Soma guardada em todas as metas                                                         | `inicio/live.ts:479`                          | goals                               | `goals.savedCents` (o bloco já tem count, achieved e items)                                                                                                              |
| Alocação maior que zero                                                                 | `inicio/live.ts:491`                          | allocation                          | bloco `allocation [{assetClass, label, currentPct}]`                                                                                                                     |
| Progresso até o preço-alvo (100 − distância)                                            | `inicio/live.ts:528`                          | dashboard.priceAlerts               | `nearTarget[].progressPct`                                                                                                                                               |
| Categorias com teto (cruza por id, 4 primeiras)                                         | `inicio/live.ts:536-555` buildCategoryBudgets | spending, budgets                   | `categoryBudgets [{categoryId, name, spentCents, limitCents, usedPct, status}]`                                                                                          |
| Nome da categoria e "fora do padrão" em 5 lançamentos                                   | `inicio/live.ts:557-586` buildRecent          | transactions, anomalies, categories | `recentTransactions [{…, categoryName, anomalyId}]`                                                                                                                      |
| Primeiro nome e saudação                                                                | `inicio/live.ts:639-641`                      | me                                  | nada (texto)                                                                                                                                                             |

## `/gastos`

- **Arquivos:** `gastos/page.tsx`, `gastos/gastos-screen.tsx`, `gastos/live.ts`, `gastos/types.ts`, `gastos/context.tsx`, `spending-charts`, `category-breakdown`, `month-forecast`, `month-picker`, `teto-meter`, `ledger-list`, `projecao/*`
- **Endpoints (11 + 3 + layout):** `/daily` de 4 meses, `/monthly?months=12` (até 24), `/v1/insights/spending?month=`, `/v1/budgets/summary[?month=]`, `/v1/transactions?limit=8`, `/v1/anomalies?status=pending`, `/v1/accounts`, `/v1/categories`; `/v1/planned-expenses`, `/suggestions`, `/projection`; `/v1/me/layouts/spending`
- **Básico:** os 3 `/daily` anteriores dão 403 e a tela inteira vira erro (`gastos/live.ts:493-497, 524-538`)
- **Sem ação hoje:** busca de lançamento (`gastos-screen.tsx:285`) e filtro por banco (`gastos-screen.tsx:433`)

| Cálculo no front                                            | Onde                                                                     | Lê                                            | Falta na API (sugestão: `GET /v1/insights/spending/overview?month=`)                                                       |
| ----------------------------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Acumulado diário dos dois meses e valor no mesmo dia        | `gastos/live.ts:144-198` cumulative, buildPace                           | daily x2                                      | `pace {current[], previous[], sameDayPreviousCents, previousTotalCents}`                                                   |
| Média dos meses fechados e previsão linear                  | `gastos/live.ts:200-238` buildMonthly                                    | monthly, daily                                | `monthly {months[], closedAverageCents, projectedCents}` (`projectedSpend` já existe em `shared/budgets`, só não sai aqui) |
| Média por dia da semana (dias antes da conexão contam zero) | `gastos/live.ts:241-269` buildWeekday                                    | daily x3                                      | `weekdayAverages [{weekday, averageCents}]`, só a partir do primeiro lançamento                                            |
| Ordem, top 5 e "outros"                                     | `gastos/live.ts:271-293` buildCategories; `category-breakdown.tsx:34-40` | spending                                      | `topCategories[5]`, `other {spentCents, sharePct}`                                                                         |
| Tetos do mês                                                | `gastos/live.ts:303-331` buildTetos                                      | budgets                                       | `/budgets/summary` com `notices[]` (ver Tetos)                                                                             |
| Nome de conta e categoria, anomalia                         | `gastos/live.ts:333-373` buildLedger                                     | transactions, accounts, categories, anomalies | `categoryName`, `accountLabel`, `anomalyId` por lançamento                                                                 |
| Rodapés (diferença no mesmo dia, mês e dias mais altos)     | `gastos/live.ts:375-427`                                                 | já calculados                                 | `pace.diffCents`, `monthly.highestMonth`, `topWeekdays[2]`                                                                 |
| Previsão x média e porcentagens                             | `gastos/types.ts:86-119` forecastFrom; `month-forecast.tsx:16,57,67`     | já calculados                                 | `forecast {spentCents, projectedCents, averageCents, diffCents, spentPct}`                                                 |

## `/gastos/categorias/[categoria]`

- **Arquivos:** `page.tsx`, `gastos/components/categoria-screen.tsx`, `category-ledger.tsx`, `gastos/live-ledger.ts`
- **Endpoints (6):** `/v1/insights/spending/categories/:id?month=&limit=100`, `/v1/insights/spending?month=`, `/v1/budgets/summary[?month=]`, `/v1/accounts`, `/v1/categories`, `/v1/anomalies?status=pending`
- **Cálculos:** `gastos/live-ledger.ts:188-247` toCategoryLedger (parte do total, variação, contagem por subcategoria só da página, nota) e `:131-174` toTransactionDays (grupos e soma por dia)
- **Falta em `/categories/:id`:** `count`, `sharePct`, `averageCents`, `changePct`, `subcategories[{categoryId, name, spentCents, count, sharePct}]`, `budget {limitCents, usedPct, status}`, total por dia e os nomes em cada lançamento. Hoje a resposta só tem `categoryId, name, month, spentCents, transactions`

## `/gastos/lancamentos`

- **Arquivos:** `page.tsx`, `lancamentos-screen.tsx`, `transaction-browser.tsx`, `transaction-days.tsx`, `list-filters.tsx`, `gastos/live-lancamentos.ts`, `lancamentos-context.tsx`
- **Endpoints (5):** `/v1/transactions?from=&to=&limit=100&cursor=`, `/v1/insights/spending?month=`, `/v1/accounts`, `/v1/categories`, `/v1/anomalies?status=pending`
- **Cálculos:**
  - `gastos/live-lancamentos.ts:77-109` toLancamentos: contagem, top 5, "outros", bancos, texto
  - `gastos/live-ledger.ts:131-174`: total por dia, somando também transferências e pagamento de fatura
  - `transaction-browser.tsx:16-28` filterDays: busca e banco só nas páginas carregadas
- **A API já aceita** `q`, `accountId` (um só), `categoryId`, `direction`, `kind`, `from`, `to`: o front não usa
- **Falta:** `accountId` em lista (ou `institution`), `count`, total por dia (regra de `shared/spending`), nomes e `anomalyId` por lançamento, `topCategories` e `other` no resumo

## `/gastos/lancamentos/[id]`

- **Arquivos:** `page.tsx`, `lancamento-screen.tsx`, `transaction-detail.tsx`, `gastos/live-ledger.ts:318-436`
- **Endpoints:** `/v1/transactions/:id`, `/v1/accounts`, `/v1/categories`, `/v1/anomalies`, `/v1/budgets/summary`; `PATCH /v1/transactions/:id`, `PATCH /v1/anomalies/:id`
- **Cálculo:** `gastos/live-ledger.ts:318-373` toTransactionDetail: categoria de cima, conta por extenso, anomalia, se entra em teto (ignora o teto total)
- **Falta em `/transactions/:id`:** `account {institutionName, type, label}`, `categoryName`, `topCategoryId`, `anomaly {id, status, guidance}`, `budgetIds[]`

## `/gastos/futuros` e `/gastos/futuros/novo`

- **Arquivos:** páginas, `projecao/api.ts`, `planned-list-screen.tsx`, `new-planned-screen.tsx`, `planned-expense-form.tsx`, `suggestion-prompt.tsx`
- **Endpoints:** `/v1/planned-expenses` (GET, POST, PATCH, DELETE), `/suggestions`, `/suggestions/dismiss`
- **Cálculo:** `projecao/components/planned-list-screen.tsx:56`, soma por mês (conta os que já terminaram ou ainda não começaram)
- **Falta:** `monthlyTotalCents` dos vigentes. A projeção já vem pronta

## `/alertas/tetos` e `/alertas/tetos/[id]`

- **Arquivos:** páginas, `tetos-screen.tsx`, `teto-screen.tsx`, `teto-cards.tsx`, `teto-meter.tsx`, `gastos/live-tetos.ts`, `gastos/tetos.ts` (protótipo)
- **Endpoints:** `/v1/budgets/summary` e `/v1/insights/spending?month=` de 6 meses; no detalhe, mais os 6 da categoria
- **Básico:** os 5 meses anteriores dão 403 e as duas telas viram erro, embora o plano inclua 2 tetos

| Cálculo no front                                         | Onde                                    | Falta em `GET /v1/budgets/summary`                                                                         |
| -------------------------------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Status por 70/100%                                       | `gastos/live-tetos.ts:28-31`            | nada: usar `items[].status`                                                                                |
| Soma de gasto e limite, porcentagem, dia de recomeço     | `gastos/live-tetos.ts:104-106, 125-137` | `totals {count, spentCents, limitCents, usedPct}`, `resetsOn`                                              |
| Histórico de 6 meses por teto                            | `gastos/live-tetos.ts:86-89`            | `items[].history [{month, spentCents, limitCents, exceeded}]`, com `null` fora do plano                    |
| Valor do aviso de 80% e se foi enviado                   | `gastos/live-tetos.ts:69, 90-101`       | `items[].notices [{pct, amountCents, sentAt}]` (hoje só `noticesSent: [80, 100]`)                          |
| Meses anteriores com teto estourado, pelo limite de hoje | `gastos/live-tetos.ts:107-124`          | `previousMonths [{month, exceeded[]}]`, com o limite vigente em cada mês (a API não guarda esse histórico) |
| Teto mais apertado                                       | `tetos-screen.tsx:115-119`              | `tightestBudgetId`                                                                                         |
| Média de 3 meses e meses estourados                      | `teto-screen.tsx:49-83`                 | `items[].averageCents` e `history[].exceeded`                                                              |

- **Ações:** "Excluir teto" só navega; faltam as chamadas `DELETE` e `PATCH /v1/budgets/:id`, que já existem na API

## `/alertas/novo-teto` e `/alertas/tetos/[id]/editar`

- **Arquivos:** páginas, `gastos/components/teto-form-page.tsx`, `alertas/components/category-history-chart.tsx`
- **Endpoints:** nenhum. Tudo é exemplo fixo e "Salvar" é link; a edição com id real dá 404 (`findTeto` do protótipo)
- **Para ligar:** `/v1/categories`; `POST /v1/budgets {categoryId, limitCents}`; `PATCH /v1/budgets/:id {limitCents}`; gasto, média e histórico da categoria (6 meses). A API não tem avisos configuráveis (só 80% e 100%) nem canal por teto

## `/assinaturas` e `/assinaturas/calendario`

- **Arquivos:** páginas, `assinaturas-screen.tsx`, `billing-calendar-screen.tsx`, `billing-calendar.tsx`, `subscription-stats.tsx`, `subscription-detail-list.tsx`, `assinaturas/live.ts`
- **Endpoints:** `/v1/subscriptions?status=active`, `/v1/accounts`, `/v1/categories`; `PATCH /v1/subscriptions/:id`

| Cálculo no front                                    | Onde                                                                            | Falta na API                                                                                                                                                       |
| --------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Nome da conta e da categoria                        | `assinaturas/live.ts:110-134` toSubscription                                    | `accountLabel`, `categoryName` por item                                                                                                                            |
| Cobranças do mês, total e nota da quinzena          | `assinaturas/live.ts:98-108, 150-184` chargesIn, calendarMonth, calendarNote    | `GET /v1/subscriptions/calendar?month=` → `{month, totalCents, days[{date, totalCents, items[{id, name, amountCents, status}]}], firstHalfCents, secondHalfCents}` |
| Anual (mensal*12), média, contagem, ordem           | `assinaturas/live.ts:216-243` toAssinaturasView                                 | `activeCount`, `yearlyTotalCents`, `averageMonthlyCents`                                                                                                           |
| Dica do maior aumento                               | `assinaturas/live.ts:189-214` buildTip                                          | `priceIncrease.diffCents`, `priceIncrease.yearlyDiffCents`                                                                                                         |
| "Já cobrada" por dia menor que hoje; grupos por dia | `billing-calendar-screen.tsx:46-49, 162, 211-245`; `billing-calendar.tsx:13-14` | `status` da cobrança (charged, expected, late) no calendário                                                                                                       |

## `/assinaturas/[id]`

- **Arquivos:** `page.tsx`, `subscription-detail-screen.tsx`, `assinaturas/live.ts:278-409`
- **Endpoints:** os 3 da lista e `/v1/transactions?q={nome}&from=&direction=debit&limit=100`
- **Cálculo:** `assinaturas/live.ts:278-288` chargesOf (acha as cobranças pelo texto) e `:292-375` toSubscriptionDetail (6 meses, total, aumento por ano, próxima prevista)
- **Falta:** `GET /v1/subscriptions/:id` (não existe) → assinatura + `yearlyAmountCents`, `charges[{transactionId, occurredOn, amountCents}]` por `merchantKey`, `history6m[{month, totalCents|null}]`, `sixMonthTotalCents`, `nextCharge {date, amountCents}`, `priceIncrease {diffCents, yearlyDiffCents}`

## `/metas`, `/metas/nova` e `/metas/[id]`

- **Arquivos:** `metas/page.tsx`, `metas-screen.tsx`, `metas/nova/page.tsx`, `metas/[id]/meta-screen.tsx`, `metas/live.ts`, `goal-form.tsx`, `goal-parts.tsx`
- **Endpoints:** `/v1/goals`, `/v1/investments/positions`, `/v1/insights/spending/monthly?months=12` (só o último mês é usado), plano atual; `POST /v1/goals`; `GET/PATCH/DELETE /v1/goals/:id`

| Cálculo no front                                              | Onde                                                    | Falta na API                                                                                                                                     |
| ------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status da meta                                                | `metas/live.ts:114-118` statusOf                        | `status` (open, achieved, overdue)                                                                                                               |
| Nome das posições vinculadas                                  | `metas/live.ts:120-124` whereOf; detalhe em `:303-341`  | `positions [{id, label, valueCents}]` no lugar de só `positionIds`                                                                               |
| Guardado, planejado por mês, abertas, atingidas, mais próxima | `metas/live.ts:150-184` toMetasView                     | `GET /v1/goals` com `summary {savedCents, plannedMonthlyCents, openCount, achievedCount, nearestGoalId, monthBalanceCents}`                      |
| Prévia: o que falta, meses e valor por mês                    | `metas/nova/page.tsx:26-31, 34-73` monthsUntil, Preview | conta de digitação, pode ficar no front; mover para `metas/live.ts` com teste. Para prévia com rendimento seria preciso `POST /v1/goals/preview` |

- `metas/nova/page.tsx` é "use client" inteira: deixar a página fina e mover a tela para `metas/components`

## `/notificacoes`

- **Arquivos:** `page.tsx`, `notificacoes/data.ts`, `notifications-feed.tsx`, `notification-list.tsx`, `device-notifications-alert.tsx`
- **Endpoints:** nenhum. Lista, canais e "Neste mês" são exemplo, também com login; "Marcar todas como lidas" não tem ação
- **Cálculo:** `notifications-feed.tsx:41-43` (filtro por grupo, novas e antigas) e contagem de novas em `page.tsx`
- **A API já tem:** `GET /v1/notifications?unread=&cursor=`, `GET /unread-count`, `POST /read-all`, `POST /:id/read`, `GET /v1/me/notification-settings`
- **Falta:** filtro por `type` ou categoria, contagem do mês por tipo ("Neste mês") e link de destino previsível a partir de `data`
- A página lê `searchParams` (`estado`, `aparelho`) e por isso é dinâmica, contra a regra de páginas estáticas

## Pré-carregamento (todas as telas)

- `prefetch/use-prefetch-screens.ts:23-68` pede os endereços de todas as abas a cada entrada, 3 por vez. No Básico, os `/daily` de meses anteriores dão 403. Com um endpoint por tela, cai para cerca de um por aba.

## W4: telas, endpoints e tratamentos de dados no front

Caminhos relativos a `src/`. Só o modo real (com login), salvo quando dito. "Falta na API" = campo que, se viesse na resposta, deixaria o front só desenhar. Formatar moeda, data e cor é papel do front e não entra na lista.

## Resumo do que falta na API

| Endpoint                                                   | O que acrescentar                                                                                                                                                                                                                                  | Tira do front                                   |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `GET /investments/summary`                                 | `monthChangeCents`, `monthChangePct`, `contributionsMonthlyAverageCents`, `positionsCount`, `latestValuedOn` (`belongings.netCents` já vem e não é usado)                                                                                          | a chamada a `/dashboard` e as contas do topo    |
| `GET /investments/evolution`                               | `interval=month`                                                                                                                                                                                                                                   | agrupamento mensal                              |
| `GET /investments/exposure` (já existe, sem uso no site)   | `abroadPct` (null sem valor) e `countries[{country,label,valueCents,pct,positionsCount,topPositions[]}]`                                                                                                                                           | exposição por país                              |
| `GET /investments/positions`                               | filtros `source` e `q`; `limit` + `others{count,valueCents,pct}`; `groups[].positionsCount`; `totals{count,valueCents,unvaluedPositions,latestValuedOn,bySource[]}`; na posição `instrumentLabel`, `assetClassLabel`, `exchangeLabel`, `rateLabel` | 8 maiores, somas, contagens, rótulos            |
| `GET /investments/allocation`                              | `profile{type,label,answeredAt}`, `items[].targetCents`, `items[].differenceCents`, `offTarget[]`, `tolerancePp`, `positionsCount`                                                                                                                 | distância em R$ e junção com o perfil           |
| `GET /market/assets/:symbol` e `/history`                  | `week52.positionPct`; `changePct`, `minCents`, `maxCents`, pontos sem null                                                                                                                                                                         | estatísticas do gráfico                         |
| `GET /belongings/:id`                                      | `netWorthSharePct`, `paidPct`, `financed`                                                                                                                                                                                                          | contas da página do bem                         |
| `GET /price-alerts` e `/:id`                               | `progressPct`; no detalhe `history{points[],minCents,maxCents}` de 30 dias, sem exigir a página do ativo do plano                                                                                                                                  | progresso, faixa e a 2ª chamada                 |
| `GET /notifications`                                       | filtro `type` (lista)                                                                                                                                                                                                                              | filtro sobre as 20 últimas                      |
| `GET /transactions`                                        | `anomaly=pending`, `sort=amount`; por item `accountLabel`, `categoryName`, `isUnusual`, `countsAsCashFlow` (`direction` já existe e não é usado)                                                                                                   | junções e regra de transferências               |
| **novo** `GET /reports/overview?period=7d\|month\|3m\|12m` | `period`, `totals`, `breakdown[]`, `balance{points[],startCents,todayCents,projection[]}`, `flow[]`, `topMovements[]`, `comparison{totals[],categories[]}`, respeitando o plano sem 403 geral                                                      | `toReportView` quase inteiro e 9 a 20 chamadas  |
| `GET /simulations/defaults`                                | `household{lastClosedMonth,incomeCents,averageSurplusCents,investedCents,realEstateCents,profile}`, `reserveGoal`, rentabilidade real por perfil e por opção                                                                                       | contexto do simulador (6 chamadas viram 1 ou 2) |
| `POST /simulations/run`                                    | projeção pronta para o gráfico, marcos, "E se…" e cenários; prévia que não gaste a cota do plano                                                                                                                                                   | a matemática financeira do front                |
| `goals`                                                    | `kind` (ex.: `emergency_reserve`)                                                                                                                                                                                                                  | reserva achada pelo nome                        |

## /investimentos

- **Arquivos:** `app/(app)/investimentos/investimentos-screen.tsx`; `features/investimentos/{live,performance,duplicates,context}.ts(x)`; `components/{overview-cards,charts,world-card,position-cards,positions-table,duplicates-note}.tsx`; `globe/*`; `features/alocacao/*`; `features/novo/empty-screens.tsx` (vazio).
- **Endpoints:** `/investments/summary`, `/investments/evolution?period=`, `/investments/positions?groupBy=class`, `/belongings`, `/price-alerts`, `/investor-profile`, `/investments/allocation`, `/dashboard`, `/investments/duplicates`.
- **Tratamentos no front:**
  - `investimentos/live.ts:toPerformance` → último ponto de cada mês, rótulos e intervalo.
  - `investimentos/live.ts:toInvestimentosView` → 8 maiores e "outras" (quantidade, total, %); exposição por país (agrupa, soma, %, 5 maiores); variação % do mês; bens = total − investido; aporte médio por mês; data do valor mais recente; alertas ativos; "sem investimentos" = sem posição.
  - `investimentos/live.ts:toPosition` → rótulos de tipo, risco e origem.
  - `components/overview-cards.tsx` → soma da contagem de posições; `components/world-card.tsx` → % fora do Brasil.
  - `alocacao/live.ts:toAllocation` → ver /investimentos/alocacao.

## /investimentos/posicoes (`?risco=`)

- **Arquivos:** `posicoes-screen.tsx`; `features/investimentos/posicoes.ts`; `components/{holdings-browser,risk-dialog,position-parts}.tsx`.
- **Endpoints:** `/investments/positions?groupBy=class`; `PATCH /investments/positions/:id` (risco).
- **Tratamentos:** `posicoes.ts:toHoldings` → total, contagem e soma por origem, data mais recente; `toHolding` → rótulos (repete `toPosition`); `holdings-browser.tsx:HoldingsCard` → busca, filtro por origem, ordenação, lista sem classe; `posicoes-screen.tsx:SummaryCards` → converte o % de texto em largura de barra.

## /investimentos/alocacao e /investimentos/alocacao/perfis

- **Arquivos:** as duas páginas em `app/(app)/investimentos/alocacao`; `features/alocacao/{live,format}.ts`; `components/{class-allocation,allocation-parts,donut,donut-arcs,fitted-text}.tsx`.
- **Endpoints:** `/investments/allocation`, `/investor-profile`, `/investments/positions?groupBy=class` (só para contar), `/investor-profile/questionnaire`.
- **Tratamentos:** `alocacao/live.ts:toAllocation` → distância do alvo em R$, classes fora do alvo (filtra e ordena), junta nome e data do perfil; `useProfileTargets` → tabela classe × alvo de cada perfil; `class-allocation.tsx:ClassGapList` → alvo em R$, "faltam/acima"; `format.ts:diffColor` → repete a tolerância de 2 p.p.
- **Protótipo sem uso nas telas:** alocação em 5 grupos (`allocation-parts`, `allocation-summary`, `prototype.ts`, `context.tsx`), registrada no doc 08.

## /investimentos/novo

- **Arquivos:** `features/investimentos/components/{new-investment-screen,investment-type-picker}.tsx`; `features/mercado/live.ts`.
- **Endpoints:** `/market/assets?q=`, `/market/assets/:symbol/quote`, `POST /investments/positions`. Existe e não é usado: `POST /investments/positions/preview`.
- **Tratamentos:** `NewInvestmentScreen` → custo e valor atual da prévia, corpo do POST por tipo, validação.

## /investimentos/duplicidade

- **Arquivos:** a tela em `app/(app)/investimentos/duplicidade`; `features/investimentos/duplicates.ts`.
- **Endpoints:** `/investments/duplicates`, `keep-separate`, `DELETE /investments/positions/:id`.
- **Tratamentos:** `duplicates.ts` → só rótulos e a frase da comparação.

## /investimentos/[ativo], /detalhes, /grafico, /eventos

- **Arquivos:** telas em `app/(app)/investimentos/[ativo]`; `features/ativo/{live,facts}.ts`; `components/{asset-panels,asset-dialogs}.tsx`.
- **Endpoints:** `/investments/positions/:id`, `/market/assets/:symbol`, `/market/assets/:symbol/history?range=`; `PATCH`/`DELETE` da posição, `POST` de movimento.
- **Tratamentos:** `ativo/live.ts:toAssetView` → rótulos, sinais e situação; indicadores: posição na faixa de 52 semanas; `toHistoryPoints`/`periodStats` → tira nulos, variação, máxima e mínima; `facts.ts:rateText` → "110% do CDI", "IPCA + 6%".

## /investimentos/bens/[bem], /bens/imovel/novo, /bens/veiculo/novo

- **Arquivos:** telas em `app/(app)/investimentos/bens`; `features/bens/live.ts`; `components/{belonging-form,asset-form-parts}.tsx`.
- **Endpoints:** `/belongings`, `/belongings/:id`, `/investments/summary`; `POST`/`PATCH`/`DELETE /belongings`.
- **Tratamentos:** `bens/live.ts:toBelongingView` → % do patrimônio, % quitado, financiado ou não; `belonging-form.tsx` → valor líquido e patrimônio depois do cadastro (prévia de digitação, pode ficar).

## /alertas

- **Arquivos:** a tela em `app/(app)/alertas`; `features/alertas/live.ts`; `components/{price-alert-list,alert-history-list}.tsx`; partes de `features/gastos` (tetos).
- **Endpoints:** `/budgets/summary`, `/price-alerts`, `/notifications?limit=20`.
- **Tratamentos:** `alertas/live.ts:toAlertHistory` → filtra tipos sobre as 20 últimas; `toPriceAlert` → progresso até o alvo; filtro de alertas ativos. Sem teto e sem alerta ativo a tela inteira vira "vazio", mesmo com histórico.

## /alertas/precos, /alertas/precos/[id], /alertas/precos/[id]/editar, /alertas/novo-preco

- **Arquivos:** `features/alertas/components/{precos-screen,preco-screen,alert-detail,target-line-chart,new-price-alert-screen,price-alert-live-form}.tsx`; a edição usa só o protótipo (`price-alert-form-page.tsx`, `price-history-chart.tsx`).
- **Endpoints:** `/price-alerts`, `/price-alerts/:id`, `/market/assets/:symbol/history?range=1mo`, `/market/assets/:symbol/quote`, `POST /price-alerts`. **Sem uso, embora a API tenha:** `PATCH` e `DELETE /price-alerts/:id`.
- **Tratamentos:** `alertas/live.ts:toPriceAlertDetail` → 30 últimos fechamentos + preço atual, mínima, máxima, faixa do gráfico, distância em R$; `alert-detail.tsx:AlertChart` → lê o alvo de volta do texto; `price-alert-live-form.tsx` → distância % até o alvo (prévia).

## /alertas/novo-teto e /alertas/tetos/*

- Código em `features/gastos` (outro lote). Deste lote, só `alertas/components/category-history-chart.tsx` (gráfico do formulário do protótipo).

## /relatorio (e /previa/<estado>/relatorio)

- **Arquivos:** `app/(app)/relatorio/relatorio-screen.tsx`; `features/relatorio/{live,view,data,export-live}.ts`; `components/{sections,charts,export-menu,export-dialogs,report-chat-aside}.tsx`.
- **Endpoints:** `/dashboard`, `/insights/spending/daily?month=` (atual e anterior), `/insights/spending/monthly?months=12`, `/insights/spending?month=` (1 a 12), `/transactions?from=&limit=100`, `/accounts`, `/categories`, `/anomalies?status=pending`; exportação: `POST /reports/exports`, `/reports/exports/:id`, `/download`.
- **Tratamentos (`relatorio/live.ts:toReportView`):** totais do período; categorias somadas mês a mês com "Outros"; saldo de cada dia voltando do saldo de hoje; previsão até o fim do mês; 2 maiores entradas e 1 saída marcadas no gráfico; entradas × saídas por dia, semana ou mês; 5 maiores movimentos (só entre os 100 mais recentes); comparação com o mês passado até o mesmo dia; categorias contra a média; textos e tendências; regra do que não conta (`IGNORED_KINDS`).
- **Plano Básico:** o pedido do mês anterior volta 403 e derruba a tela.

## /relatorio/linha-do-tempo

- **Arquivos:** `features/relatorio/components/{timeline-screen,full-timeline}.tsx`; `relatorio/live.ts`.
- **Endpoints:** todos os do Relatório + `/transactions` paginado.
- **Tratamentos:** `relatorio/live.ts:toTimelineDays` → agrupa por dia, junta conta, categoria e anomalia, filtra por tipo só o que já foi carregado; `LiveTimeline` → contagem e totais tirados do relatório por posição.

## /simulador, /simulador/objetivo, /simulador/corte

- **Arquivos:** `features/simulador/{build,data}.tsx`, `{inputs,live,projection}.ts`, `lib/*`, `components/{simulator-page,simulator-nav,sections,projection-chart,save-simulation}.tsx`.
- **Endpoints:** `/simulations/defaults`, `/simulations/spending-suggestions`, `/insights/spending/monthly?months=12`, `/investor-profile`, `/belongings`, `/goals`; `POST /simulations` (objetivo e corte). **Sem uso:** `POST /simulations/run`; de `/defaults`, `referenceRates`, `returnByHorizon` e `assumptions`.
- **Tratamentos:** `simulador/live.ts:toSimulatorContext` → último mês fechado, sobra média de 3 meses, soma dos imóveis, reserva pelo nome, rentabilidade por perfil, "outros cortes"; `build.tsx` + `lib/{finance,goal,cut,retirement}.ts` → toda a simulação (projeção, aporte, marcos, cenários, "E se…").

## /simulador/salvas

- **Arquivos:** a página; `components/saved-list.tsx`; `saved.ts`; `live.ts:toSavedFromApi`.
- **Endpoints:** `GET /simulations`, `DELETE /simulations/:id`; aposentadoria só no `localStorage`.
- **Tratamentos:** `toSavedFromApi` → valor e resumo lidos campo a campo de `input`/`result`; `saved-list.tsx` → filtro por tipo e contagem.

## Consumidores indiretos (outros lotes)

- `/` (Início) e `/perfil/investidor` usam partes de investimentos, alocação e novo (`NewUserSpending` em Gastos).
