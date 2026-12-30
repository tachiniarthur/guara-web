# 7. Pontos de atenção

## Inconsistências e particularidades (confirmadas no código)

1. **Protótipo e real**: com as três variáveis `NEXT_PUBLIC_*`, toda a área logada lê a API; a exceção é a conexão de
   banco dos primeiros passos. Sem nenhuma, é protótipo. Com só parte delas o build falha. Carregando, os cards guardam
   o lugar com "—". Telas desenhadas sem dado real: [08-funcionalidades-futuras.md](08-funcionalidades-futuras.md)
   (**não remover sem registrar lá**).
2. **Um controle que a API ainda não atende** só aparece no protótipo (a tela inteira usa `PrototypeOnly`; o controle confere `live`). Os três menus da lista de
   lançamentos ainda são só aparência (ver `docs/refatoracao/pendencias.md`).
3. **Contas e textos são da API**: não some, compare nem formate valor na tela. Falta um campo? Ele entra na rota
   `/v1/screens/...` e o contrato é gerado de novo.
4. **Assistente único (16/11/2026)**: Web e API têm só o Lobo Guará. Na API saíram o catálogo de assistentes, o
   encaminhamento (`call_assistant`), a `@menção`, `GET /v1/chat/assistants`, `PUT /v1/me/plan/assistants`, `assistants` e
   `limits.specialists` do plano e `assistant`/`calledBy` das mensagens (migração `0040_single_assistant`). O SSE não tem mais
   o evento `assistant`; `tool` vem como `{ name }`. A etapa de onboarding `assistants_and_channels` virou `notification_channels`.
5. **Chat real (17/11/2026)**: `features/conversas/api.ts` (conversas, mensagens, busca, renomear/excluir) `chat-turns.ts` e `sse.ts`
   (envio com SSE; turno pendente em zustand, parar a resposta com `AbortController`). A conversa só é criada
   na primeira pergunta (`/conversas` = nova; o endereço vira `/conversas/<uuid>`). O conteúdo nunca vai para o
   `localStorage` (chaves `["chat",…]` fora do `query-persist`). Erros da API aparecem na mensagem não enviada
   (429 limite de IA, 403 plano, 409 já respondendo). Anexo, microfone, fixar/compartilhar/exportar foram removidos (sem API).
6. **Configurações**: canais e tipos de aviso são da API; aparência fica no navegador. A simulação de aposentadoria
   salva também fica no navegador (a API pede a idade).
7. **`OFFLINE_NOTE`** ("dados de hoje, 14:30") é texto fixo do protótipo.
8. **`schema.parse` lança** se a API mudar o formato: a tela mostra o erro com "Tentar de novo". Por isso a API é
   publicada antes do site.
9. **Layout editor**: largura editável, altura não (decisão de 17/11/2026; o app mobile ainda edita a altura); campo novo no bloco salvo → publicar API antes (`strictObject`, 422).
10. **Rotas estáticas**: ler `searchParams` em `page.tsx` torna a rota dinâmica e piora a navegação (ver `docs/performance.md`);
    estados do protótipo (`?estado=`, hoje só Relatório e Alertas) passam pelo `proxy.ts` + `/previa`.
    As páginas por id são dinâmicas (id = uuid da API).
11. **API de teste dorme**: login espera até 60 s; plano tem 6 retries; primeiro load pode demorar.
12. **Plano**: `POST /me/plan` só funciona onde `ALLOW_PLAN_SELF_SERVICE=true`; em produção a API recusa (cobrança ainda inexistente).
13. **Nomes**: README do Web cita `api/` e `mobile/` ao lado; hoje a pasta é `guara-api/`. `CLAUDE.md` cita `apps/mobile`, que não existe aqui.
14. **Banco de teste (`GuaraDados`, Supabase)**: migrações até a `0040` aplicadas em 16/11/2026 (o `pnpm db:migrate` é manual,
    não roda no deploy do Render). O plano gratuito **pausa o projeto por inatividade**: o Render cai com
    `tenant/user postgres.<ref> not found` até alguém restaurar o projeto no painel do Supabase.
15. **Usuários do banco de teste**: desde 16/11/2026 são só as 9 personas fictícias (`@guara.test`, senha `guara-dev-123`; veja
    "Contas de teste" em `04-integracao-api.md`). As contas reais anteriores foram apagadas; cópia dos dados antigos só na máquina
    de quem rodou o seed. O CPF das personas fica vazio no remoto (`cpfMasked: null`).

## Não confirmado / não explorado

- As telas foram conferidas no navegador em 30/12/2026 com as personas, no site e na API locais.
- **Relatório**: o saldo dia a dia é estimado (saldo de hoje das contas menos o que entrou e saiu depois; compra no
  cartão não conta).
- **Exportação**: depende do worker da API (fila). Sem worker, o pedido fica "Na fila" e o aviso não chega.
- Regras de negócio profundas da API (detectores de anomalia/assinatura, cálculo de metas, alocação): só os nomes dos módulos.
- Fluxo de Open Finance (Malvo) no Web: telas existem, sem integração.
- `docs/ux/README.md` tem inventário de telas e revisão de UX com pendências próprias; não reproduzido aqui.
