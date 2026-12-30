# 6. Padrões, comandos e testes

## Comandos (Web; usar Node 24: `source ~/.nvm/nvm.sh && nvm use`)

`pnpm dev` · `pnpm build` · `pnpm start` · `pnpm lint` · `pnpm typecheck` (`next typegen && tsc --noEmit`) ·
`pnpm test` (vitest run) · `pnpm test:watch` · `pnpm format` / `format:check`.
Verificação de uma mudança: `pnpm lint && pnpm typecheck && pnpm test` (+ `pnpm build` se mexer em rotas).
**Estado em 30/12/2026: lint, tipos e formatação limpos; 79 arquivos e 341 testes passando.**
Hooks: pre-commit = lint-staged (eslint --fix + prettier); commit-msg = commitlint **Conventional Commits** com
escopo (`feat(web): …`). Ferramenta: `rtk` reescreve comandos de shell (hook global do usuário).

## Código

- TypeScript estrito; `import type` obrigatório (ESLint `consistent-type-imports`); `_` prefixa não usados.
- Prettier: 100 colunas, plugin Tailwind (ordena classes de `cn`/`cva`). Comentários e UI em **pt-BR**.
- Server vs client: `page.tsx` servidor fino; telas interativas `"use client"` em `*-screen.tsx`.
- Next 16 tem **breaking changes**: ler `node_modules/next/dist/docs/` antes de usar APIs (AGENTS.md). Usa `proxy.ts`
  (não `middleware.ts`), `PageProps<"/rota">`/`LayoutProps` tipados (gerados por `next typegen`), `params`/`searchParams` async.
- Camadas, nomes, dados e segurança: `docs/padroes-de-codigo.md`.
- Estilo: classes Tailwind com tokens; `cn()` de `lib/utils`; variantes com `cva`; nada de CSS por tela.
- Nomes: pastas/rotas em pt-BR (`gastos`, `metas`, `alertas`), arquivos kebab-case, componentes PascalCase, hooks `useX`.
- Acessibilidade: `role="status"/"alert"`, `aria-label` em controles, foco, teclado no editor de layout.
- Movimento: sempre tokens/comportamentos de `docs/ux/README.md`.

## Testes (Vitest 5 + Testing Library + jsdom)

`vitest.config.ts`: `globals: true`, `include: src/**/*.test.{ts,tsx}`, `css: false`, setup `vitest.setup.ts` (jest-dom).
Arquivos `*.test.ts(x)` **ao lado do código**, em três tipos: regra pura (entradas de formulário, escalas de gráfico,
sessão, cópia local), hook e tela (Testing Library, com `vi.mock` do módulo da API). Não há Playwright no repositório.

## Testes da API (resumo)

Jest unitário `*.spec.ts` junto do código (116 suítes, 845 testes) e e2e em `test/*.e2e-spec.ts` (36 suítes, 259 testes;
Supabase local + Redis 6380, e só em endereço local). O contrato com fornecedores é opcional e o manual de IA custa
dinheiro (só com autorização). Verificação: `pnpm lint && pnpm typecheck && pnpm test && pnpm build`.
