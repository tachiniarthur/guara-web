# Padrões de código (guara-web)

Curtos e com exemplos do próprio projeto. Na dúvida, copie o exemplo citado. A API tem o dela em
`guara-api/docs/padroes-de-codigo.md`.

## Camadas

```
app/          rotas e composição: page.tsx fina, telas que juntam features, a moldura (shell)
  ↓
features/     uma pasta por funcionalidade: <tela>-screen.ts, regras puras, components/
  ↓
components/ hooks/ lib/ stores/     usado por mais de uma feature
```

- A importação só desce, e uma feature não importa de outra. O ESLint recusa o contrário. Se duas precisam, suba
  para o compartilhado (ex.: `components/ui/mata-card.tsx`) ou componha em `app/` (ex.: `app/(app)/gastos`).
- Sem `index.ts` que só reexporta: importe do arquivo.
- `"use client"` só onde há estado ou evento. A `page.tsx` fica no servidor e não lê `searchParams`.

## Dados

- **Uma tela, um hook, uma chamada.**

  ```ts
  // features/metas/goals-screen.ts
  export function useGoalsScreen({ enabled }: { enabled: boolean }) {
    return useQuery(apiQuery(GOALS_SCREEN_PATH, zGoalsScreenDtoOutput, { enabled }));
  }
  ```

- **A API calcula, a tela desenha.** Não some, compare, ordene nem formate valor no site. Falta um campo? Ele entra na
  rota `/v1/screens/...` e o contrato é gerado de novo (`pnpm api:generate`).
- Tipos de resposta vêm de `lib/api-contract/types.gen.ts`. Não escreva à mão nem importe código da API.
- Depois de gravar, `invalidateApi(client, "/v1/goals")`. As rotas de tela ficam velhas sozinhas.
- Resposta da API não vai para `useState` nem para uma store. O que dá para calcular na renderização não vira estado
  nem `useEffect`.

## Componentes

- Um componente, uma responsabilidade. Passou de umas 50 linhas ou de 15 caminhos, divida.
- Composição e variantes no lugar de vários booleanos: `<Button variant="danger">`, não `<Button danger>`.
- Carregando nunca é tela vazia: os cards ficam no lugar com "—" (`*-placeholders.ts`). Erro ocupa a tela só com
  `isLoadingError`; falha ao atualizar mantém o que já estava.
- O que a API ainda não atende não aparece com login: a tela inteira usa `<PrototypeOnly>` (404) e o controle confere
  `live` (`useSession`). Registre em `docs/contexto/08-funcionalidades-futuras.md`.
- Movimento, gráficos, breadcrumb e editor de layout: regras em `CLAUDE.md` e `docs/ux/README.md`.

## Formulários

- A leitura do que foi digitado é uma função pura e testada (`features/metas/goal-input.ts`,
  `lib/money-input.ts`). Ela só avisa na hora: quem decide é a API.
- O hook do formulário (`features/alertas/use-price-alert-form.ts`) guarda os campos, valida e envia. O componente só
  desenha.

## Nomes e TypeScript

- Código em inglês, rotas e textos em português. Arquivos em kebab-case, componentes em PascalCase.
- Nome completo (`transaction`, não `tx`); função começa com verbo; booleano com `is`, `has`, `can` ou `should`.
- Sem `any`, `@ts-ignore` nem `as` para calar erro. Função exportada declara o retorno; valores fixos são união de
  literais. Mais de três parâmetros viram um objeto.
- `import * as z from "zod"`: a outra forma leva 60 KB de traduções para as telas (o ESLint recusa).
- Comentário explica o porquê, não o quê.

## Segurança

- **Quem autoriza é a API.** `SessionGate` só decide o que desenhar.
- **Toda resposta é validada** com zod em `lib/api.ts`, a única porta para a rede. Supabase só para login.
- **Id que vem do endereço** passa por `isUuid` ou `encodeURIComponent` antes de virar caminho:

  ```ts
  enabled: enabled && isUuid(id);
  ```

- **No `localStorage` só a abertura das abas** (`PERSISTED_PATHS`, em `lib/query-persist.ts`). Perfil, lançamentos e
  conversas nunca. Uma rota nova só entra na lista se não tiver dado de contato nem lançamento.
- **Sair apaga tudo**, com ou sem rede (`endLocalSession`). Store nova com dado da pessoa precisa ser limpa em
  `lib/session.tsx`.
- **Só `NEXT_PUBLIC_*` públicas** no site. Nenhum segredo.
- **Endereço externo novo** (script, imagem, API) precisa entrar em `lib/security-headers.ts`; prefira não ter.
- Nada de `dangerouslySetInnerHTML`: o texto do assistente vira elementos do React.
- "Ocultar valores" cobre todo texto com moeda (`components/layout/values-mask.tsx`); campo novo de dinheiro segue o
  mesmo caminho.

## Testes

- Ao lado do código, `*.test.ts(x)`: regra pura, hook ou tela. O nome diz o comportamento esperado.
- Mudou uma regra sem teste? Primeiro o teste do comportamento de hoje.
- Antes do commit: `pnpm lint && pnpm typecheck && pnpm test`, e `pnpm build` se mexeu em rotas.
