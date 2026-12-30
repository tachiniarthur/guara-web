# Desempenho da navegação

Auditoria de 04/11/2026. Medido com Playwright num build de produção (`next build` + `next start`,
modo protótipo), clicando no menu lateral de uma aba para a outra. A rede foi simulada com 200 ms de
latência, o tempo que as funções da Vercel levavam para responder (elas rodavam nos EUA,
`gru1::iad1`). Valores são a mediana de 5 rodadas. Scripts de medição: `nav.js`, `idle.js`,
`parity.js` (fora do repositório).

## O que causava a lentidão

1. **Abas renderizadas no servidor a cada clique.** Início, Gastos, Assinaturas, Investimentos,
   Metas, Relatórios, Alertas, Conversas, Posições e o detalhe do ativo liam `searchParams` (para
   os estados do protótipo, `?estado=erro` etc.). Isso as tornava dinâmicas (ƒ): o Next não as
   pré-carrega, e cada clique esperava uma ida ao servidor (nos EUA) para o conteúdo e outra para
   o JavaScript da página, sem nada na tela até a resposta. Simulador e Assistentes (tela removida em 16/11/2026), que não liam
   a URL, já eram geradas no build e abriam em ~40–70 ms.
2. **Investimentos era a maior**: 470 KB de HTML e ~2.800 nós no DOM (as outras: 120–280 KB e
   600–1.200 nós), por isso a mais lenta das dinâmicas.
3. **Globo de Investimentos** redesenhava ~12 mil pontos a cada quadro (60 por segundo) enquanto
   gira sozinho, criando objetos e textos por ponto e medindo os rótulos a cada quadro (o que força
   o layout). Custava ~8% da thread principal o tempo todo num computador rápido.

Não havia back-end envolvido na troca de abas: as telas usam dados do protótipo e a API só é
chamada uma vez por sessão (`GET /v1/me`, com cache de 30 min).

## O que mudou

- **Telas geradas no build.** A tela de cada aba foi para `<rota>-screen.tsx` (com a prop `estado`)
  e a `page.tsx` só a renderiza sem estado. Com `?estado=`, o `src/proxy.ts` reescreve a requisição
  para `/previa/<estado>/<rota>`, que desenha a mesma tela no estado pedido; o endereço não muda.
  Assim os estados do protótipo continuam funcionando, e a navegação normal não passa pelo
  servidor: os links pré-carregam a página inteira e ela é servida da borda.
- **Globo:** laço dos pontos sem alocação (projeção no próprio laço, cor como índice), tamanho dos
  rótulos medido uma vez, e 30 quadros por segundo no giro automático (60 ao arrastar, na inércia e
  ao girar até um país). O desenho é o mesmo (conferido em captura).
- **Região das funções da Vercel em São Paulo** (`vercel.json`, `gru1`) para as rotas que ainda
  são dinâmicas.

## Antes × depois

Clique no menu até a tela nova (ms):

| Aba           | Antes | Depois |
| ------------- | ----: | -----: |
| Início        |   270 |     60 |
| Gastos        |   486 |     78 |
| Assinaturas   |   473 |     64 |
| Investimentos |   506 |     98 |
| Simulador     |    66 |     72 |
| Metas         |   261 |     55 |
| Relatórios    |   466 |     59 |
| Alertas       |   257 |     48 |
| Assistentes   |    38 |     41 |

- Tempo até a página ficar interativa: igual ao da tela (sem tarefas longas depois do clique, nos
  dois casos).
- Requisições por navegação: de 1–16 para 0–13. As que sobram são pré-carregamentos dos links da
  página nova, que não bloqueiam a tela.
- Commits do React por navegação: iguais (3–6).
- Memória JS: de 14 para 12 MB.
- Globo com Investimentos parada: thread principal ocupada de ~7,8% para ~2,4%.
- Paridade: 135 combinações (15 rotas × 9 estados) comparadas entre o build antigo e o novo; 134
  idênticas em texto, status e endereço. A diferença foi um erro de hidratação intermitente em
  `/investimentos/posicoes?estado=erro`, que não se repetiu em 6 tentativas nos dois builds.

## Telas com dados da API (17/11/2026)

Com login, as telas esperam a API. Para que a navegação não dependa disso a cada clique:

- **Uma chamada por tela** (`/v1/screens/...`, desde 30/12/2026) e cache por endereço (`lib/api-query.ts`).
- **Pré-carregamento das abas** (`app/(app)/shell/use-prefetch-screens.ts`): depois que a tela aberta carrega, as outras abas do
  menu são buscadas por trás (3 chamadas por vez).
- **Cópia no navegador** (`lib/query-persist.ts`) e sessão otimista: ao reabrir o site, a abertura de cada aba
  aparece na hora, se for do mesmo dia, e se atualiza por trás. O resto não vai para o `localStorage`.
- **Menos JavaScript** (30/12/2026, comprimido, primeira visita): Início 345 KB (eram 473), Gastos 351 (478),
  Entrar 321 (346). O zod entra com `import * as z`, sem as traduções; o editor de layout só carrega ao editar.

Medição com Playwright, persona Marina, site local (`next dev`) e API local (a de teste no Render não
respondia no dia): depois do Início, Gastos, Assinaturas, Investimentos, Simulador, Metas, Relatórios e
Alertas abriram **sem nenhuma chamada nova à API**. No Relatório, trocar o período levou 100–300 ms (7 dias
na primeira vez, ~0,5–1 s, por buscar o mês anterior). O que sobra de espera é o tempo da própria API na
primeira visita (no Render gratuito, de 1 a 5 s por chamada e até ~1 min para acordar).

## Atenção na medição

O primeiro desenho num canvas leva ~4 ms normalmente, mas ~2.100 ms no Chrome headless com a CPU
desacelerada pelo DevTools (inicialização gráfica). Com CPU 4× mais lenta, Investimentos chegava a
4–26 s por causa disso, o que não acontece num aparelho real. Por isso a comparação acima é sem
desaceleração de CPU.

## Pendências

- **Tempo da API de teste:** Render gratuito na Virgínia e banco em São Paulo; cada chamada leva de 1 a 5 s
  e a primeira depois de parada, até ~1 min. O cache e o pré-carregamento escondem isso depois da primeira
  tela; para a primeira, só plano pago ou API mais perto do banco.

- **API no plano gratuito do Render:** dorme após 15 min sem uso; a primeira chamada levou 33,6 s
  (as seguintes, ~0,5 s). Com login de verdade, isso aparece como "Preparando sua conta…" ao abrir
  o site. Resolve com plano pago (decisão de custo).
- **API na Virgínia e banco em São Paulo:** cada `GET /v1/me` faz 5 idas e voltas sequenciais ao
  banco (transação, papel, claims, consulta, commit). Juntar papel e claims num comando economiza
  uma por requisição; mexe no caminho do RLS e precisa dos testes e2e (Docker) antes.
- **Rotas ainda dinâmicas** (menos usadas): lançamentos e detalhe, alertas de preço e tetos,
  metas (detalhe e nova), notificações, configurações, simulações salvas, gráfico do ativo e
  `perfil/investidor`. Estão em São Paulo agora; podem seguir o mesmo caminho da prévia.
- **Três variantes no DOM:** as telas desenham celular, tablet e desktop e escondem por CSS
  (Investimentos tem ~2.800 nós por isso). Trocar por renderização por largura no cliente
  mudaria o layout no primeiro quadro; fica como está.
