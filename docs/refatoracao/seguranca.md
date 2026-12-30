# Auditoria de segurança (guara-web)

Base: OWASP Top 10:2025 e ASVS 5.0 nível 2, no que cabe a um site que só lê a API. Todos os arquivos
do código final foram relidos por inteiro. Nenhum ataque foi testado fora do ambiente local. Não
existe `docs/auditoria` neste repositório, então não havia achado anterior para reverificar.

**Resultado:** 7 achados na revisão (Fase 1) e 11 na auditoria (Fase 3). Nenhum dá acesso à conta de
outra pessoa pela rede. Todos estão corrigidos, justificados ou, quando dependem do projeto remoto
do Supabase ou de decisão de produto, em [pendencias.md](pendencias.md).

| Severidade | Fase 1 | Fase 3 | Corrigidos | Justificados ou em pendencias.md |
| ---------- | -----: | -----: | ---------: | -------------------------------: |
| Crítica    |      0 |      0 |          0 |                                0 |
| Alta       |      1 |      0 |          1 |                                0 |
| Média      |      4 |      3 |          6 |                                1 |
| Baixa      |      2 |      4 |          5 |                                1 |
| Informação |      0 |      4 |          1 |                                3 |

## O que foi conferido

- **Acesso.** O site não tem Route Handler nem Server Action: as páginas são geradas no build e todo
  dado vem da API com o token da pessoa. `SessionGate` só decide o que desenhar; quem autoriza é a
  API. `src/proxy.ts` só reescreve os estados do protótipo (Relatório e Alertas).
- **Entrada.** `lib/api.ts` valida toda resposta com zod; ids no endereço passam por
  `encodeURIComponent` ou conferência de uuid; não há `dangerouslySetInnerHTML`, `eval` nem HTML
  montado; o texto do assistente vira elementos do React. O destino depois do login é fixo, então
  não há redirecionamento para endereço de fora.
- **Sessão.** Fluxo PKCE do Supabase; sair apaga o token mesmo sem rede; 401 encerra só a sessão
  deste navegador; trocar de conta em outra aba não mostra dado da anterior.
- **Exposição.** As únicas variáveis no navegador são as três `NEXT_PUBLIC_*`, que são públicas por
  desenho. O chat nunca vai para o `localStorage`; a cópia local só tem as aberturas das abas.
- **Configuração.** CSP, HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy` e proibição de
  `iframe` em `src/lib/security-headers.ts`, com teste; ações do CI fixadas por SHA.
- **Semgrep** (TypeScript, React, Next, OWASP e segredos): 759 avisos, todos lidos, nenhum real. São
  textos sem tradução, `{...props}` e índices dinâmicos em tabelas fixas.
- **Dependências** (`pnpm audit`): nenhuma vulnerabilidade em produção (eram 48). Em desenvolvimento havia uma
  crítica (`cross-spawn`), cinco altas (`cross-spawn` e `js-yaml`) e outras menores, quase todas
  presas pelo gerador do contrato. As versões corrigidas foram fixadas em `pnpm-workspace.yaml` e o
  contrato gerado saiu idêntico. Restam 2 moderadas (`minimatch`, do eslint-config-next), que pedem
  versão major.
- **Segredos.** Nenhum no código nem nos arquivos versionados.

Skills pedidas e não disponíveis aqui (`typescript-security-review`, `ecc-security-review`,
`sharp-edges`, `differential-review`, `semgrep`, `supply-chain-risk-auditor`, `fp-check`,
`variant-analysis` e o agente `typescript-security-expert`): a verificação de cada uma foi feita à
mão, com o binário do Semgrep, `pnpm audit`, busca de variantes de cada achado confirmado e leitura
do diff da branch.

## Fase 3: achados da auditoria

Linhas do código depois da correção.

### Média

- **W1** · `src/lib/supabase.ts:15` (`endLocalSession`), `src/lib/session.tsx`
  - **Exploração:** quem saía sem internet, ou com o Supabase fora, via a tela de entrada, mas o
    token continuava no navegador. A próxima pessoa no mesmo computador reabria a conta.
  - **Correção:** o token é apagado do navegador sempre. Teste com o Supabase fora, e conferido no
    navegador.
- **W2** · `src/lib/supabase.ts:25` (`endAllSessions`), `src/components/layout/account-actions.tsx`
  - **Exploração:** "Sair de todos os aparelhos" podia falhar em silêncio (a biblioteca engole 401,
    403 e 404), e a pessoa achava que um aparelho perdido tinha saído.
  - **Correção:** os outros aparelhos saem primeiro; se falhar, a tela avisa e não sai deste.
    Testes de falha e conferido no navegador: o outro aparelho não renova mais a sessão.
- **W3** · trocar a senha não pede a senha atual nem um código. **Situação:** depende de ligar
  `secure_password_change` no projeto remoto; pendencias.md.

### Baixa

- **W4** · `src/lib/session.tsx`: o e-mail digitado na entrada ficava no `sessionStorage` depois de
  sair. **Correção:** limpo ao encerrar a sessão.
- **W5** · `src/lib/session.tsx`: trocar de conta por outra aba mostrava a tela da conta anterior por
  um instante. **Correção:** volta para "carregando" antes.
- **W6** · as regras de senha só valem no formulário. **Situação:** `password_requirements` do projeto
  remoto; pendencias.md.
- **X1** · `src/features/investimentos/performance-chart-layout.ts` (`gridTicks`): uma rentabilidade
  absurda (acima de 4.000%) criava milhões de linhas e travava a aba. **Correção:** quantidade de
  linhas limitada, com teste.

### Informação

- **W7, W8** · e-mail com conta é informado no cadastro, e excluir a conta ou baixar os dados não pede
  a senha de novo: ver API-118 e B3 em `guara-api/docs/refatoracao/seguranca.md`.
- **X2** · a busca de lançamentos fica no endereço (`?busca=`), então vai para o histórico do
  navegador. **Situação:** é o que permite voltar à lista filtrada; pendencias.md.
- **Y4** · `src/components/layout/values-mask.tsx`: "ocultar valores" não cobria "R$ 1,74 mi" nem os
  campos do simulador. **Correção:** cobre os dois, com teste.

## Fase 1: achados de segurança da revisão

Linhas da linha de base (`4a72c7a`).

- **WEB-003** · média · `next.config.ts:11`: A CSP só tem frame-ancestors, e o token do Supabase e a cópia dos dados ficam no localStorage: um script injetado lê tudo. Acrescentar object-src 'none'; base-uri 'self'; form-action 'self' e connect-src com a API e o Supabase; script-src em Report-Only primeiro (medir antes de exigir).
  - Situação: corrigido: CSP completa com HSTS (connect-src só com a API e o Supabase); script-src com 'unsafe-inline' justificado em decisoes.md
- **WEB-078** · alta · `src/components/layout/values-mask.tsx:24-29, 43`: Com 'ocultar valores' ligado, valores que chegam depois aparecem em claro: quando o React só troca o texto ('—' vira 'R$ 1.249,90'), o observer chama mask(record.target) com o próprio nó de texto, e o TreeWalker nunca visita a raiz (conferido no jsdom: 0 nós). O mesmo vale para nó de texto adicionado direto. Correção: se node.nodeType === Node.TEXT_NODE, mascarar o próprio nó antes de percorrer; teste trocando nodeValue com hidden ligado.
  - Situação: corrigido, com teste e conferido no navegador
- **WEB-079** · média · `src/components/layout/values-mask.tsx:8, 28`: Só mascara textos com R$: posições dos EUA continuam mostrando 'US$ 1.234,56' (ativo, alertas, posições). Incluir US$ na regex, com teste.
  - Situação: corrigido, com teste e conferido no navegador
- **WEB-101** · média · `src/lib/query-persist.ts:14-16, 84-91`: Lançamentos, saldos, posições e o celular em E.164 (GET /v1/me, escopo 'perfil') ficam em claro no localStorage por até 3 dias, mesmo com a sessão vencida (o chat fica de fora, certo). Tirar o telefone e os detalhes de lançamento da cópia (lista de caminhos permitidos: só as visões das abas), reduzir para 24 h e apagar quando a sessão expirar.
  - Situação: corrigido: a cópia local guarda só as aberturas das abas, sem lançamentos nem contato, por 1 dia, e é apagada ao sair
- **WEB-189** · média · `src/features/perfil/components/sections.tsx:369-388`: "Aparelhos com acesso" lista aparelhos inventados (iPhone, MacBook) numa conta real: numa tela de segurança isso assusta ou esconde um acesso de verdade. A API só guarda aparelhos de push (`GET /v1/me/devices`), não sessões: com `live`, não mostrar a lista e registrar em docs/contexto/08.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-434** · baixa · `src/features/relatorio/components/export-dialogs.tsx:60-61`: O id de ?exportado= vai cru para o endereço da API (export-live.ts 55): ver lá.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-447** · baixa · `src/features/relatorio/export-live.ts:55,66`: O id vem de ?exportado= e entra no caminho sem encodeURIComponent: um link '?exportado=../../outra-rota' faz um GET autenticado em outra rota da API (só leitura, resposta recusada pelo schema). Validar uuid.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
