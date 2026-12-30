# 5. Fluxos de dados

## Sessão e entrada

```
/boas-vindas → /entrar | /boas-vindas/criar → (e-mail+código | senha | CPF | Google/Apple)
   Supabase Auth → onAuthStateChange(SIGNED_IN) → SessionProvider.resolveStatus()
   → GET /v1/me/plan → plan? signedIn → "/" : onboarding → /onboarding/cpf → … → /onboarding/plano
```

Primeiros passos: CPF (`PUT /v1/me/cpf`, não muda depois) → plano (`POST /me/plan`; em produção a API recusa
com 403, só o ambiente de teste ativa direto) → bancos (protótipo, `sessionStorage`) → perfil de investidor
(API; respostas em `sessionStorage` até gravar) → canais de aviso (API).
`stores/auth-flow` (sessionStorage) guarda `passwordPending`/`signUpPending` para o gate não redirecionar cedo.
Cadastro: após o código, grava nome (`PATCH /me`), CPF e celular.

**Sair** (`lib/supabase.ts`): `endLocalSession` apaga o token deste navegador mesmo sem rede; `endAllSessions`
encerra primeiro os outros aparelhos e lança erro se não conseguir. Um 401 encerra só a sessão deste navegador;
sem rede, a sessão continua e a tela mostra "sem conexão". Ao sair, o cache, a cópia local e o fluxo de entrada
são limpos.

## Tela com dados reais (padrão)

```ts
// features/metas/goals-screen.ts
export const GOALS_SCREEN_PATH = "/v1/screens/goals";
export const useGoalsScreen = ({ enabled }: { enabled: boolean }) =>
  useQuery(apiQuery(GOALS_SCREEN_PATH, zGoalsScreenDtoOutput, { enabled }));
```

A resposta já vem calculada e com os textos prontos (`{ cents, formatted }`): a tela só desenha. O tipo e o schema
vêm de `lib/api-contract`, gerado do OpenAPI da API com `pnpm api:generate`. Para mudar um campo, mude a API,
exporte o contrato e gere de novo.

A tela mostra erro só com `isLoadingError` (nunca carregou). Falha ao atualizar mantém o que já estava.

## Cache das consultas (rapidez na navegação)

- **Uma chave por endereço**: `apiQuery(path, schema)` usa `["api", path]` e guarda o JSON cru. Fica fresca por
  5 minutos; depois a tela abre com o que tem e atualiza por trás.
- **Pré-carregamento** (`app/(app)/shell/use-prefetch-screens.ts`): quando a tela aberta termina de buscar, busca
  por trás as outras abas do menu (3 por vez).
- **Cópia no navegador** (`lib/query-persist.ts`): só a resposta de abertura de cada aba (`PERSISTED_PATHS`), por
  1 dia, com o id da pessoa. Perfil, lançamentos, detalhes e conversas nunca vão para o `localStorage`. Com o plano
  guardado, a sessão entra na hora e confirma por trás. Sair apaga tudo.
- **Depois de gravar**: `invalidateApi(client, ...prefixos)` busca de novo o que está na tela;
  `markApiStale` só marca (ex.: o item acabou de ser excluído). As respostas `/v1/screens/*` ficam velhas sempre,
  porque juntam dados de vários módulos.
- **Tentativas**: recusas (4xx) não se repetem, menos 408 e 429; o resto tenta mais uma vez.

## Mapa tela → hook → endpoints

Os endereços de leitura começam com `/v1/screens`.

| Tela                       | Hook                                                                                | Leitura                                                            | Outros endereços                                        |
| -------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------- |
| Moldura (menu, cabeçalhos) | `useCurrentUser` (`hooks/`)                                                         | `/shell`                                                           | —                                                       |
| Início                     | `useHomeScreen` (`inicio/home-screen.ts`)                                           | `/home`                                                            | —                                                       |
| Gastos                     | `useSpendingScreen` (`gastos/spending-screen.ts`)                                   | `/spending?month=`                                                 | —                                                       |
| Lançamentos                | `useTransactionsScreen`, `useTransactionDays`                                       | `/transactions`, `/transactions/days`                              | —                                                       |
| Lançamento                 | `useTransactionDetail`                                                              | `/transactions/:id`                                                | `PATCH /v1/transactions/:id`, `PATCH /v1/anomalies/:id` |
| Categoria                  | `useCategoryScreen`                                                                 | `/spending/categories/:id?month=`                                  | —                                                       |
| Gastos futuros             | `usePlannedExpenses`, `useSuggestedExpenses`, `useSpendingProjection` (`projecao/`) | `/planned-expenses`, `/suggestions`, `/projection`                 | `/v1/planned-expenses`                                  |
| Tetos                      | `useBudgetsScreen`, `useBudgetDetail`, `useBudgetForm` (`gastos/`)                  | `/budgets`, `/budgets/:id`, `/options`, `/preview`                 | `/v1/budgets`                                           |
| Alertas                    | `useAlertsScreen`                                                                   | `/alerts`                                                          | —                                                       |
| Alertas de preço           | `usePriceAlertsScreen`, `usePriceAlertScreen`, `usePriceAlertForm`                  | `/price-alerts`, `/price-alerts/:id`                               | `/v1/price-alerts`, `/v1/market/assets`                 |
| Assinaturas                | `useSubscriptionsScreen`, `useSubscriptionCalendar`, `useSubscriptionDetail`        | `/subscriptions`, `/calendar`, `/:id`                              | `PATCH /v1/subscriptions/:id`                           |
| Investimentos              | `useInvestmentsScreen`, `usePerformance`                                            | `/investments`, `/investments/performance`                         | —                                                       |
| Posições, duplicidade      | `usePositionsScreen`, `useDuplicatesScreen`                                         | `/investments/positions`, `/duplicates`                            | `/v1/investments/positions/:id`                         |
| Página do ativo            | `useAsset`, `useAssetDetails`, `usePriceHistory`                                    | `/investments/positions/:id` (+ `/market`, `/details`, `/history`) | `/v1/investments/positions/:id` (+ `/movements`)        |
| Bens                       | `useBelonging`, `useBelongingPreview`                                               | `/investments/belongings/:id`, `/preview`                          | `/v1/belongings`                                        |
| Alocação e perfis          | `useAllocationScreen`, `useAllocationProfiles`                                      | `/investments/allocation`, `/profiles`                             | —                                                       |
| Metas                      | `useGoalsScreen`, `useGoal`, `useGoalPreview`, `useGoalPositionOptions`             | `/goals`, `/goals/:id`, `/preview`, `/position-options`            | `/v1/goals`                                             |
| Simulador                  | `useRetirementSimulator`, `useGoalSimulator`, `useSpendingCutSimulator`             | `/simulator/retirement`, `/goal`, `/spending-cut`                  | —                                                       |
| Simulações salvas          | `useAccountSimulations`                                                             | `/simulator/saved`                                                 | `/v1/simulations`                                       |
| Relatório                  | `useReportScreen`, `useReportTimeline`, `useReportTimelineDays`                     | `/report?period=`, `/report/timeline`, `/timeline/days`            | `/v1/reports/exports`                                   |
| Notificações               | `useNotificationsSummary`, `useNotificationItems`                                   | `/notifications`, `/notifications/items`                           | `/v1/notifications`                                     |
| Perfil, Configurações      | `useProfileScreen`, `useNotificationSettings`                                       | `/profile`                                                         | `/v1/me`, `/v1/me/notification-settings`                |
| Planos                     | `usePlansScreen`                                                                    | `/plans`                                                           | `/v1/me/plan`                                           |
| Perfil de investidor       | `useQuestionnaire`, `useProfileResult`, `useSaveProfile`                            | `/investor-profile`, `/investor-profile/result`                    | `/v1/investor-profile`                                  |
| Chat                       | `conversas/api.ts`, `chat-turns.ts`                                                 | —                                                                  | `/v1/chat/*` (SSE)                                      |
| Layout de Início e Gastos  | `useScreenLayout` (`layout/`)                                                       | —                                                                  | `GET/PUT /v1/me/layouts/:screen`                        |

## Formulários e escrita

Formulários são controlados com `useState`. A leitura e a validação do que foi digitado ficam em funções puras e
testadas (`features/<funcionalidade>/*-input.ts`, `lib/money-input.ts`, `lib/cpf|phone|password`), só para avisar na
hora: quem decide é a API. O envio usa `useMutation` com `apiRequest`; o erro mostra `ApiError.message` e o sucesso
chama `invalidateApi`.

## Layout das telas (Início, Gastos)

`useScreenLayout(screen, defs)`: leitura `GET /v1/me/layouts/:screen` (+ cópia `localStorage guara:layout:<tela>`);
editar usa rascunho; "Concluir" grava local com `pending` e envia `PUT`; se falhar, reenvia ao reabrir.
`mergeLayout` reconcilia blocos novos/desconhecidos. Nunca chama DELETE.

## Estado local (Zustand)

`chat-panel` (painel aberto e conversa atual), `privacy` (ocultar valores), `settings` (`localStorage`),
`spending-month` (mês escolhido em Gastos), `goal-draft` (valores do simulador para a meta nova),
`saved-simulations` (`localStorage`: sem login, e a aposentadoria com login), `profile-answers`,
`onboarding-banks` e `auth-flow` (`sessionStorage`).

Resposta da API nunca é copiada para uma store nem para `useState`.
