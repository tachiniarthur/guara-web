# Decisões da refatoração (guara-web)

Dúvidas resolvidas pela opção mais simples e segura, sem parar o trabalho. As da API estão em
`guara-api/docs/refatoracao/decisoes.md`.

## Base

- **Ponto de partida:** a `main` (`4a72c7a`). Trabalho na branch local
  `refactor/full-review-and-security-audit`, sem push.
- **Versões:** Next.js 16.4.6, React 19.3, TypeScript 6.0, TanStack Query 5, zod 4.6, Zustand 5,
  Tailwind 4, Vitest 5, Node 24, pnpm 12.10. O Next ficou em 16.4.6 (e não 16.5) por ser a correção
  mais próxima da versão que o projeto usava.
- **Linha de base:** lint, tipos, build e formatação passando; 270 testes.
- **Skills que não existem neste ambiente** (`react-best-practices`, `composition-patterns`,
  `next-dev-loop` e as de segurança): os padrões foram seguidos à mão, pela documentação do Next em
  `node_modules/next/dist/docs`. A conferência com o site rodando foi feita com Playwright.

## Estrutura

- **Uma tela, uma chamada.** Cada tela tem um hook que lê uma rota `/v1/screens/...` e desenha o que
  veio. `data.ts`, `live.ts` e `context.tsx` acabaram.
- **Tipos e schemas gerados** do contrato da API em `src/lib/api-contract` (`pnpm api:generate`). Não
  são editados à mão.
- **Sentido das importações:** compartilhado, depois `features`, depois `app`. Uma feature não importa
  de outra; o que duas usam subiu para `components`, `hooks` ou `lib`. O ESLint cobra.
- **A moldura do app** (`shell`) fica em `src/app/(app)/shell`, porque junta telas de várias features.
- **O protótipo continua** sem as variáveis `NEXT_PUBLIC_*`, e as telas que ainda não têm dado real
  não foram apagadas. O que saiu de uma tela com login está em
  `docs/contexto/08-funcionalidades-futuras.md`.
- **Configuração pela metade falha no build:** ou as três variáveis, ou nenhuma.
- **O pacote `shadcn` saiu**: os componentes são todos do projeto, e a única folha de estilo importada dele não
  tinha efeito em nenhuma tela.

## Comportamento

- **Erro só ocupa a tela quando não há nada para mostrar.** Falha ao atualizar mantém o que estava.
- **Recusas (4xx) não são repetidas**, menos demora (408) e excesso de pedidos (429).
- **Controle sem função numa conta real não aparece** (renovar banco, trocar foto, trocar e-mail,
  aparelhos com acesso, biometria). Continua no protótipo. Exceção: os três menus da lista de
  lançamentos, que fazem parte do desenho da tela e estão em pendencias.md.

## Segurança

- **CSP com `'unsafe-inline'` em scripts.** As telas são geradas no build para abrir na hora, e
  `nonce` exigiria montar cada página a cada pedido. O resto da política impede carregar código de
  fora e mandar dados para outro endereço.
- **Cópia local só das aberturas das abas, por 1 dia**, sem lançamentos nem contato. Antes eram todas
  as respostas, por 3 dias.
- **Sair de todos os aparelhos** encerra primeiro os outros e só depois este, para uma falha não
  deixar a pessoa sem saber.
- **Três dependências do gerador do contrato fixadas** em `pnpm-workspace.yaml` (`overrides`), porque
  ele prende versões vulneráveis. Sai quando houver versão nova do gerador.
- **Ações do CI fixadas por SHA.**

## Simplificações avaliadas e não feitas

Do passe final de simplificação, dez itens foram pulados: ou juntavam telas que hoje mudam
separadas, ou alterariam algo que a pessoa vê.
