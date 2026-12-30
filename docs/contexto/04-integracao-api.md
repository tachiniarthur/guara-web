# 4. Guará API e integração com o Web

A API é **só consulta**. Docs dela: `guara-api/CLAUDE.md`, `guara-api/docs/architecture.md`,
`guara-api/docs/progress/` (etapas E01–E19). Swagger em `/docs` (não em produção). Teste: `https://guara-api-tphy.onrender.com`
(dorme parado; ~45–50 s para acordar: o Web tem retries longos por isso).

## Arquitetura da API

- NestJS 11, TS strict, CommonJS; `src/modules/<dominio>/` = `module`, `controller` (só HTTP), `service`
  (regra), `repository` (SQL Drizzle), `processor` (fila, só no worker), `ai-tools`. Referência: `modules/users`.
  Schemas zod em `src/shared/schemas` (TS puro); DTO com `createZodDto`.
- Prefixo global `/v1`; helmet; CORS por `CORS_ORIGINS`; headers aceitos `Authorization, Content-Type, Idempotency-Key, X-Request-Id`.
- Globais: `JwtAuthGuard` (JWT Supabase via JWKS, `role=authenticated`), `UserRateLimitGuard`, `ActivePlanGuard` (402 sem plano, exceto
  `@Public()`/`@WithoutPlan()`), `ZodValidationPipe`, `IdempotencyInterceptor`, `ZodSerializerInterceptor`, `GlobalExceptionFilter`.
- Banco: Postgres/Supabase, RLS por usuário (`Database.withUser`), 42 migrações Drizzle (a `0040_single_assistant` tirou a turma de assistentes). Redis: BullMQ + cache. Worker separado.
- Regras: dinheiro em **centavos inteiros** (`*Cents`), ausente = `null`, datas `timestamptz`, mês/dia em America/Sao_Paulo,
  rotas em inglês, mensagens em pt-BR. Percentuais chegam como **string** (`"93.33"`) → `apiPercent` no Web.
- Integrações: Malvo (Open Finance), Brapi (B3), Twelve Data (EUA), Anthropic (chat), Resend, Expo Push.
- Testes: Jest (`*.spec.ts` ao lado do código, 85), e2e em `test/` (37, exige Supabase local + Redis 6380), contrato, manual de IA.

## Contrato HTTP

- **Auth**: `Authorization: Bearer <access_token>`. Rotas abertas: `GET /v1/health`, `POST /v1/auth/email-status`, `POST /v1/auth/login`.
- **Erro**: `{ "error": { "code", "message" (pt-BR), "details" } }`. Códigos: `BAD_REQUEST, UNAUTHORIZED, FORBIDDEN, NOT_FOUND,
VALIDATION_ERROR (422, details.issues), PLAN_LIMIT_REACHED (403), SUBSCRIPTION_REQUIRED (402), CONFLICT (409),
INTERNAL_ERROR, AI_USAGE_LIMIT_REACHED (429), UPSTREAM_UNAVAILABLE (503)` (+ `INVALID_CREDENTIALS`, `CPF_*`, `RATE_LIMITED` usados no login/CPF).
- **Listas**: `{ data: [...] }`; paginadas por cursor: `{ data, nextCursor }` (cursor opaco; `?limit=&cursor=`).
- Escritas aceitam `Idempotency-Key`. `DELETE` pode devolver 204 (o `apiRequest` do Web **não lê corpo vazio**).

## Cliente HTTP do Web (`src/lib/api.ts`)

`apiRequest<T>(path /v1/…, zodSchema, {method, body, signal})`:

1. exige `env.apiUrl`; 2. pega o token em `getSupabase().auth.getSession()`; 3. `fetch` com `Accept` e `Content-Type` JSON;
2. falha de rede → `ApiError("network")`; `TimeoutError` → `unavailable`; `AbortError` repropagado;
3. `!ok` → lê `{error}` e vira `ApiError(code, message, status, details)` (códigos mapeados em `SERVER_CODES`, senão por status);
4. sucesso → `schema.parse(json)` (**resposta inesperada lança ZodError**).
   `ApiError.code` ∈ `bad_request, validation_failed, unauthorized, forbidden, not_found, conflict, plan_limit_reached,
subscription_required, rate_limited, invalid_credentials, cpf_*, internal, unavailable, network`; `message` já é pt-BR.
   Não há refresh/retry no cliente (o refresh do token é do Supabase, `autoRefreshToken`). Os schemas de
   resposta são gerados do contrato (`lib/api-contract/zod.gen.ts`).

## Autenticação (Web)

- `lib/supabase.ts`: cliente PKCE, sessão persistida no navegador; **usado só para auth**.
- `features/acesso/auth.ts`: e-mail+código OTP (`signInWithOtp`/`verifyOtp`), Google/Apple (`signInWithOAuth`),
  cadastro com senha (`signUp` + código), esqueci/nova senha (`updateUser`), login por senha ou CPF via **`POST /v1/auth/login`**
  (devolve `accessToken/refreshToken/expiresIn` → `supabase.auth.setSession`), checagem `POST /v1/auth/email-status`
  (`exists, providers, hasPassword, cpfRegistered`; 12 s de timeout, falha = segue sem aviso).
- `SessionProvider` (`lib/session.tsx`): `status = loading|signedOut|onboarding|signedIn|unavailable`.
  `GET /v1/me/plan` decide: sem plano → `onboarding`; 401 → encerra a sessão deste navegador; falha → retries (2,4,8,12,16,18 s) → `unavailable`.
  Acorda a API com `GET /v1/health` ao montar.
- Permissões: o Web só distingue **plano** (limites: `bankConnections`, `aiQuestionsPerMonth`, …).
  Não há perfis/papéis. Autorização real é da API (RLS + plano).

## Endpoints que o Web consome

- **Leitura das telas:** uma rota por tela em `GET /v1/screens/...`, com os números calculados e os textos prontos.
  O mapa tela, hook e endereço está em [05](05-fluxos-de-dados.md#mapa-tela--hook--endpoints).
- **Escrita:** as rotas de cada recurso (`/v1/goals`, `/v1/budgets`, `/v1/investments/positions`…).
- **Contrato:** tipos e schemas gerados em `src/lib/api-contract` a partir do `openapi.json` exportado pela API
  (`node dist/scripts/export-openapi.js <destino>` lá, `pnpm api:generate` aqui). Não editar à mão.
- **Todas as rotas, com quem pode chamar:** `guara-api/docs/refatoracao/seguranca.md`.

**Chat** (`features/conversas/api.ts`, `chat-turns.ts`, `sse.ts`): `GET/POST /v1/chat/conversations`,
`GET/PATCH/DELETE /conversations/:id`, `GET /conversations/:id/messages`, `POST /conversations/:id/messages`
(SSE: `message`, `delta`, `tool`, `reply`, `done`, `error`) e `GET /v1/chat/search`.

**Limites que a tela pode receber:** 429 `RATE_LIMITED` (600 pedidos por minuto ou o teto diário de uma rota cara),
409 `CONFLICT` nos tetos técnicos, 403 `PLAN_LIMIT_REACHED` e 402 `SUBSCRIPTION_REQUIRED`. A mensagem da API já é
para a pessoa.

**Existem na API e o site não chama:** `connections` (Open Finance), `category-rules`, `chat/usage`, `investments/exposure`
e as leituras antigas (`dashboard`, `insights`, `budgets/summary`…), que o app mobile usa.

## Contas de teste (personas)

O banco da API de teste e o Supabase local têm 9 usuários **fictícios** (`pnpm db:seed:personas`, no `guara-api`; detalhes em
`guara-api/docs/personas.md`). E-mail `@guara.test`, senha **`guara-dev-123`** para todos. Úteis para ver cada visão:

| E-mail (`@guara.test`) | Plano  | Histórico | Para ver                                                                 |
| ---------------------- | ------ | --------- | ------------------------------------------------------------------------ |
| `marina.duarte`        | Pro    | 24 meses  | usuário típico, tudo preenchido                                          |
| `rafael.nogueira`      | Pro    | 24 meses  | renda alta, carteira grande e arrojada, 3 bens                           |
| `camila.bastos`        | Plus   | 12 meses  | freelancer, renda irregular, carteira pequena                            |
| `antonio.ferraz`       | Plus   | 24 meses  | aposentado, conservador; só 12 meses liberados; consentimento vence logo |
| `lucas.pereira`        | Básico | 12 meses  | só 3 meses liberados, 2 tetos, sem metas (o Básico permite 2)            |
| `juliana.almeida`      | Pro    | 24 meses  | duas rendas, financiamento, escola, mercado pesado                       |
| `beatriz.campos`       | Plus   | 12 meses  | MEI, recebimentos muito variáveis                                        |
| `helena.quintana`      | Básico | 3 meses   | pouco histórico                                                          |
| `tiago.ramos`          | Básico | nenhum    | conta nova: sem bancos, carteira nem onboarding (telas de usuário novo)  |

## Como consultar a API numa tarefa

1. Achar o controller: `guara-api/src/modules/<dominio>/*.controller.ts` (rota + decorators `@Public/@WithoutPlan/@RequiresFeature`).
2. Contrato exato (request/response): `guara-api/src/shared/schemas/<dominio>.schema.ts`.
3. Regra: `<dominio>.service.ts`; limites de plano: `shared/plans/catalog.ts` + `common/plans`.
4. Etapa/decisão: `guara-api/docs/progress/etapas/E##-*.md`. Chat: seção "Chat (Lobo Guará)" do `docs/architecture.md`.
5. Mudança de contrato no Web que exija campo novo em recurso com `strictObject` (layouts): **publicar a API antes**.
