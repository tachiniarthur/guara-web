# Achados da revisão (guara-web)

Cada arquivo foi lido por inteiro na linha de base. 487 achados de qualidade e bugs (487 com situação registrada); os 7 de segurança estão em `seguranca.md`.
Linhas citadas são as da linha de base.

### `components.json`

- **WEB-001** · morto · baixa: iconLibrary aponta para lucide, que o projeto não usa (ícones próprios em ui/icon.tsx). Ajustar ao remover a dependência.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `eslint.config.js`

- **WEB-002** · tipos · baixa: Sem @typescript-eslint/no-floating-promises e sem no-restricted-imports para a fronteira entre camadas (ui/stores/lib importando features). Ligar as duas regras para o refactor não regredir.
  - Situação: corrigido: regras no-floating-promises e no-restricted-imports (camadas) ligadas

### `package.json`

- **WEB-004** · morto · média (linhas 35, 41, 46-48): Dependências sem nenhum import em src/ e scripts/: recharts, react-is (só peer do recharts), lucide-react, react-hook-form e @hookform/resolvers. Remover e rodar pnpm install.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `pnpm-workspace.yaml`

- **WEB-005** · morto · baixa: Entrada sobre lucide-react sai junto com a dependência não usada.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `src/app/(app)/alertas/alertas-screen.tsx`

- **WEB-006** · camada · média (linhas 78-124): Mistura a escolha protótipo/API, a regra de estado (erro, vazio, carregando), as contagens e a função swap() (monta JSX, equivale a componente dentro do componente) numa função de ~170 linhas. Extrair useAlertasScreen(estado) → { state, tetos, priceAlerts, history } e um componente <CardFallback state main />.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/alertas/novo-teto/page.tsx`

- **WEB-007** · bug · alta (linhas 3-5): Na conta real abre o formulário do protótipo (TetoFormPage), que não chama a API: a pessoa 'salva' e nenhum teto é criado. O site só lê /v1/budgets/summary; nunca usa POST, PATCH nem DELETE /v1/budgets, que já existem. Fazer como novo-preco: tela que escolhe entre TetoLiveForm (useMutation + invalidateApi de /v1/budgets, /v1/dashboard e /v1/insights) e o protótipo.
  - Situação: corrigido: teto criado e editado pela API (formulário com prévia da API)

### `src/app/(app)/alertas/precos/[id]/editar/page.tsx`

- **WEB-008** · bug · alta (linhas 10-13): Só procura em priceAlertDetails: na conta real 'Editar' e 'Renovar com outro alvo' (alert-detail.tsx:71, 77) dão 404. Repassar o id para uma tela client que usa GET e PATCH /v1/price-alerts/:id (reaproveitar PriceAlertLiveForm com mode='editar').
  - Situação: corrigido: edição pela API; disparado cria outro alerta do mesmo ativo

### `src/app/(app)/alertas/precos/[id]/page.tsx`

- **WEB-009** · camada · média (linhas 9-16): await searchParams anula o generateStaticParams: o comentário 'Os do protótipo saem no build' não é verdade e o clique no alerta volta ao servidor. Tirar searchParams da página e ler ?estado= na tela client (só protótipo) dentro de Suspense.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-010** · bug · alta (linhas 9-16): Na conta real, confirmar 'Cancelar alerta' é só um link (UrlDialog em preco-screen.tsx:118) e 'Pausar' não tem ação (alert-detail.tsx:84): o alerta continua ativo e ainda avisa. Ligar a DELETE e PATCH /v1/price-alerts/:id (confirmar se a API aceita pausar; se não, tirar o botão no modo live).
  - Situação: corrigido: cancelar usa DELETE; Pausar só no protótipo (a API não pausa)

### `src/app/(app)/alertas/precos/page.tsx`

- **WEB-011** · camada · média (linhas 9): Lê searchParams (?vazio) e torna dinâmica uma lista frequente: cada clique espera o servidor. Ler o parâmetro só no protótipo via /previa (ou useSearchParams dentro de Suspense) e deixar a página estática.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/alertas/tetos/[id]/editar/page.tsx`

- **WEB-012** · bug · alta (linhas 10-13): Só procura o teto nos dados do protótipo (findTeto): na conta real o botão 'Editar teto' (teto-screen.tsx:28) leva a /alertas/tetos/<uuid>/editar e dá 404. Fazer como o detalhe: página só repassa o id, e a tela client busca o teto pela API e salva com PATCH /v1/budgets/:id; protótipo continua com findTeto.
  - Situação: corrigido: teto criado e editado pela API (formulário com prévia da API)

### `src/app/(app)/alertas/tetos/[id]/page.tsx`

- **WEB-013** · bug · alta (linhas 9-11): Na conta real, confirmar 'Excluir teto' é só um link para /alertas/tetos (UrlDialog em teto-screen.tsx:266-280): nada é excluído. Trocar por mutação DELETE /v1/budgets/:id com erro visível, e só então voltar à lista.
  - Situação: corrigido: a exclusão chama a API e só então volta para a lista

### `src/app/(app)/alertas/tetos/page.tsx`

- **WEB-014** · camada · média (linhas 9): Lê searchParams (?vazio) e torna dinâmica a lista de tetos. Mesma correção de alertas/precos/page.tsx.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/assinaturas/assinaturas-screen.tsx`

- **WEB-015** · front · baixa (linhas 188, 196): Breadcrumb com 'hidden @desk:flex' some no tablet (regra do projeto: hidden flex-wrap @tab:flex) e há uma div vazia na 196. Corrigir a classe e apagar a div.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/configuracoes/page.tsx`

- **WEB-016** · camada · baixa (linhas 7-8): Lê searchParams (?aparelho=desligado, só protótipo) e deixa a rota dinâmica. Ler no componente client dentro de Suspense.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/app/(app)/conversas/historico/page.tsx`

- **WEB-017** · camada · baixa (linhas 1): 'use client' na própria page.tsx. Mover para historico-screen.tsx e deixar a página como componente de servidor fino, igual às outras abas.
  - Situação: corrigido

### `src/app/(app)/gastos/gastos-screen.tsx`

- **WEB-018** · bug · média (linhas 285-290, 433-439): Controles mortos em tela que é só API: 'Buscar lançamento' sem onValueChange, filtro por banco sem value/onChange (tocar em um banco não filtra) e 'Conectar' sem ação. Ligar busca e filtro a GET /v1/transactions?q=&accountId= (ou levar a /gastos/lancamentos com o filtro) e 'Conectar' à tela de bancos; se não for agora, tirar os controles e registrar em docs/contexto/08.
  - Situação: corrigido: busca e banco abrem a lista já filtrada e Conectar leva à conexão de bancos (faf2e09)
- **WEB-019** · tamanho · média (linhas 90-474): Função de ~385 linhas: 5 buscas, regra do mês escolhido/futuro, montagem das opções e um renderBlock com switch de todos os blocos. Extrair useGastosScreen() (mês, estado, view) e um componente por bloco em features/gastos/components/blocks; a tela só monta a grade.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-020** · front · média (linhas 95-131): Calcula no componente o mês mostrado, se é futuro, o rótulo curto e a lista de 24 meses (12 de previsão + reais). A visão da tela deveria devolver month, kind (real|projection), closed e availableMonths; o rótulo curto fica numa função pura testada.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/inicio-screen.tsx`

- **WEB-021** · front · média (linhas 45-65, 146-160): (lido em HEAD) Refaz no componente saudação, data, mês e plural de pendências enquanto carrega, e useHomeView junta 12 respostas. Com GET /v1/screens/home a tela lê uma visão só; deixar os textos de carregamento como '—' ou numa função pura. Já em alteração por outra pessoa.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/investimentos/[ativo]/ativo-screen.tsx`

- **WEB-022** · duplicação · baixa: Mesmo bloco de estados das outras telas do ativo (ver eventos-screen.tsx): usar o hook único.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/investimentos/[ativo]/detalhes/detalhes-screen.tsx`

- **WEB-023** · duplicação · baixa: Mesmo bloco de estados das outras telas do ativo (ver eventos-screen.tsx): usar o hook único.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/investimentos/[ativo]/eventos/eventos-screen.tsx`

- **WEB-024** · duplicação · média (linhas 28-45, 134): O bloco 'id inválido ou 404 → notFound, outro erro → ErrorBlock, sem dado → carregando' está repetido em eventos, gráfico, detalhes e ativo-screen. Criar useAssetScreen(id) → { state, asset, market } e usar nas quatro. O fator do evento (134) deve ser formatado em features/ativo.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/investimentos/[ativo]/grafico/grafico-screen.tsx`

- **WEB-025** · front · média (linhas 49-54, 89-92): Calcula no front variação, máxima e mínima do período (periodStats) a partir do histórico, casa o período do gráfico com o de desempenho para achar o CDI e converte o preço médio (/100). GET /v1/market/assets/:symbol/history deveria devolver changePct, highCents, lowCents e cdiPct do intervalo.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-026** · duplicação · baixa (linhas 40-46): Formatadores de moeda e porcentagem próprios, já existentes em lib/format e lib/live-format (signed, percent). Usar os compartilhados.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-027** · tamanho · baixa (linhas 56-232): Função de ~170 linhas com busca, contas e todo o desenho. Separar o seletor de período, o gráfico e o resumo em componentes de features/ativo/components.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/investimentos/alocacao/page.tsx`

- **WEB-028** · camada · média (linhas 1-265): 'use client' numa page.tsx de 265 linhas com busca, cálculo de distância até o alvo e desenho. Mover para alocacao-screen.tsx e features/alocacao/components; distância em centavos deveria vir da API (differenceCents em /v1/investments/allocation).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/investimentos/alocacao/perfis/page.tsx`

- **WEB-029** · camada · baixa (linhas 1): 'use client' na page.tsx. Mover para perfis-screen.tsx.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/investimentos/bens/[bem]/bem-screen.tsx`

- **WEB-030** · front · média (linhas 237-239): Junta /v1/belongings/:id com /v1/investments/summary só para calcular 'parte do patrimônio' e '% quitado'. A API deveria devolver netWorthPct e paidPct no próprio bem (some uma chamada).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-031** · tamanho · baixa (linhas 139-153, 1-289): Tela com diálogos de editar e excluir e o cálculo do diff do PATCH no mesmo arquivo. Mover os diálogos para features/bens/components e o diff para uma função pura changedFields(original, form), usada também em meta-screen.tsx.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/investimentos/bens/imovel/novo/page.tsx`

- **WEB-032** · camada · baixa (linhas 1): 'use client' desnecessário: a página só desenha o formulário, que já é client. Remover a diretiva.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/investimentos/bens/veiculo/novo/page.tsx`

- **WEB-033** · camada · baixa (linhas 1): 'use client' desnecessário (igual a bens/imovel/novo). Remover a diretiva.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/investimentos/investimentos-screen.tsx`

- **WEB-034** · front · média (linhas 181-195): useInvestimentosView consome 8 endpoints e a tela ainda troca a rentabilidade por período (withPerformance). Uma visão única (GET /v1/screens/investments) deveria trazer totais, maiores posições, 'outras', exposição por país e variação do mês; a troca de período continua em /v1/investments/evolution.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-035** · tamanho · baixa (linhas 74-75, 173-329): ~155 linhas com renderBlock e um contexto (PositionsCount) criado só para passar 2 números. Passar por props e extrair os blocos.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/investimentos/posicoes/posicoes-screen.tsx`

- **WEB-036** · front · média (linhas 45, 68): Usa o texto já formatado como dado: '12,5%'.replace(',', '.') vira a largura da barra, sem barWidth(); com '—' (classe sem valor) a largura é inválida. Expor pct numérico em HoldingClass e usar style={{ width: barWidth(pct) }}.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/metas/[id]/meta-screen.tsx`

- **WEB-037** · erro · média (linhas 301): Erro ao buscar as posições é ignorado (positions.data ?? { data: [] }): a meta ligada a posições mostra 'Posição · —' sem dizer que falhou. Mostrar o aviso de erro no bloco quando positions.error.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-038** · front · baixa (linhas 113-124): Decide no front quais marcos (25/50/75/100%) foram atingidos. A API pode devolver milestones [{ pct, amountCents, reached }] em /v1/goals/:id.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-039** · tamanho · média (linhas 210-231, 1-391): 391 linhas com 8 componentes, diálogos de editar/excluir e diff do PATCH com JSON.stringify. Mover EditDialog, RemoveDialog e os cards para features/metas/components e o diff para função pura testada.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/metas/metas-screen.tsx`

- **WEB-040** · front · média (linhas 144-147): Regra do plano no front (goals.length >= maxGoals decide se pode criar), juntando /v1/goals com /v1/me/plan. GET /v1/goals deveria devolver { used, limit, canCreate }.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/metas/nova/page.tsx`

- **WEB-041** · front · média (linhas 26-31, 42-65, 84-89): A prévia faz no front quanto falta, meses até a data, valor por mês (sem rendimento, como a tela avisa) e soma das posições escolhidas: segunda versão da conta que a API faz ao criar. Criar POST /v1/goals/preview com a mesma regra (falta, meses, aporte com rendimento) e só formatar.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-042** · camada · baixa (linhas 1): 'use client' na page.tsx com toda a tela. Mover para nova-meta-screen.tsx.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/notificacoes/page.tsx`

- **WEB-043** · bug · alta (linhas 15-19, 51, 73, 91): Com login a tela mostra sempre notificações de exemplo ('Avisos enviados em setembro') enquanto o contador do menu vem da API; 'Marcar todas como lidas' não faz nada. A API já tem GET /v1/notifications, POST /v1/notifications/read-all, POST /v1/notifications/:id/read e GET/PATCH /v1/me/notification-settings. Criar features/notificacoes/api.ts e ler dela no modo live (protótipo preservado sem as variáveis).
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-044** · camada · baixa (linhas 66-70): Lê searchParams (?estado=, ?aparelho=) e por isso a rota é dinâmica, contra a regra de navegação. Mover para notificacoes-screen.tsx com prop de estado e registrar em /previa.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/app/(app)/perfil/bancos/[banco]/renovar/page.tsx`

- **WEB-045** · bug · baixa (linhas 19-24, 34): Datas de validade fixas do protótipo (Open Finance ainda simulado). Quando houver conexão real, ler da API (ainda não há rota HTTP de conexões); até lá, não abrir a rota no modo live.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/app/(app)/perfil/editar/email/page.tsx`

- **WEB-046** · bug · média (linhas 15, 51, 59): Mostra 'arthur.r@exemplo.com' fixo como e-mail que recebeu a confirmação e 'Reenviar link' não faz nada; a tela é aberta por 'Trocar e-mail' no perfil real (profile-data-form.tsx:132). Usar supabase.auth.updateUser({ email }) e o e-mail da sessão; reenviar com auth.resend.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/app/(app)/perfil/excluir-conta/page.tsx`

- **WEB-047** · bug · alta (linhas 83-97, 127, 136): 'Excluir conta' é só um link para /boas-vindas: o campo EXCLUIR e o checkbox não são lidos e nenhuma conta é apagada (a tela afirma que os dados são apagados). A API já tem DELETE /v1/me. Criar excluir-conta-screen.tsx client: botão desabilitado até digitar EXCLUIR e marcar, chama a API, depois signOut (limpa cache e stores) e só então navega; erro visível.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-048** · bug · média (linhas 30-33, 75-78): Textos fixos de exemplo ('Nubank e do Itaú', 'plano Completo') aparecem para conta real e 'Baixar meus dados (LGPD)' não tem ação. Ler plano e bancos de useUser/useMyPlan e ligar o botão ao endpoint de exportação; sem endpoint, desabilitar com aviso em vez de prometer o e-mail.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/app/(app)/perfil/investidor/page.tsx`

- **WEB-049** · camada · baixa (linhas 5-9): Lê ?pergunta= no servidor e deixa o questionário dinâmico. Ler com useSearchParams na tela client.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/app/(app)/perfil/planos/page.tsx`

- **WEB-050** · bug · média (linhas 21-25, 58, 69-70, 79): Com login mostra sempre 'Você está no Plus: 4 bancos e 40 perguntas por mês' e limites fixos, seja qual for o plano. Ler GET /v1/me/plan e GET /v1/plans (já existem) no modo live; no protótipo, manter os dados de exemplo.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-051** · bug · média (linhas 104): 'Cancelar assinatura' é só um link para /perfil: a pessoa acha que cancelou. Ligar à API (não há rota de cancelar hoje: criar) ou trocar por texto que diga como cancelar.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-052** · tipos · baixa (linhas 21-25): plans.find((p) => p.atual)! em nível de módulo quebra a página inteira se os dados mudarem. Receber o plano atual por prop.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/app/(app)/relatorio/relatorio-screen.tsx`

- **WEB-053** · morto · baixa (linhas 90): div vazia sem função. Apagar.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(app)/simulador/salvas/page.tsx`

- **WEB-054** · camada · baixa (linhas 11-13): Lê ?estado= no servidor e deixa a rota dinâmica. Usar /previa (proxy) como Relatório e Alertas.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/app/(onboarding)/boas-vindas/codigo/page.tsx`

- **WEB-055** · duplicação · baixa (linhas 1-13): Quase igual a entrar/codigo/page.tsx e lê ?estado= no servidor (rota dinâmica). Um CodeScreen com prop purpose resolve as duas.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/app/(onboarding)/boas-vindas/layout.tsx`

- **WEB-056** · duplicação · baixa: Idêntico a entrar/layout.tsx. Juntar as duas pastas num route group (auth) com um layout só.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/app/(onboarding)/desbloqueio/page.tsx`

- **WEB-057** · bug · baixa (linhas 24-39): 'Sair da conta' só navega para /boas-vindas sem signOut (a sessão e o cache continuam no aparelho), 'Usar a senha' não faz nada e desbloquear é um link para '/'. Nenhum link leva à tela hoje; antes de usá-la, chamar signOut() de useSession. Não apagar (protótipo).
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/app/(onboarding)/entrar/codigo/page.tsx`

- **WEB-058** · duplicação · baixa (linhas 1-13): Quase igual a boas-vindas/codigo/page.tsx (ver lá).
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/app/(onboarding)/entrar/layout.tsx`

- **WEB-059** · duplicação · baixa: Idêntico a boas-vindas/layout.tsx (ver lá).
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/app/(onboarding)/onboarding/bancos/[banco]/erro/page.tsx`

- **WEB-060** · bug · baixa (linhas 118): Código e data do erro fixos ('MLV-401 · 23/09/2026 14:32'). Omitir no modo live até existir erro real da conexão.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/app/(onboarding)/onboarding/bancos/[banco]/page.tsx`

- **WEB-061** · bug · baixa (linhas 16): Validade da autorização é uma data fixa. Calcular hoje + 12 meses com lib/format.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/app/(onboarding)/onboarding/bancos/[banco]/sucesso/page.tsx`

- **WEB-062** · bug · média (linhas 16-29, 71): Conta nova de verdade vê dados fixos: '64 organizados', '2 de 4 conexões do plano Plus' e Nubank sempre conectado; com banco=nubank ele aparece duas vezes com a mesma key do React. Montar a lista por useOnboardingBanks (sem repetir) e o limite por useMyPlan; não mostrar contagem que não existe.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/app/(onboarding)/onboarding/bancos/page.tsx`

- **WEB-063** · bug · média (linhas 49-54): Campo de busca de banco sem handler: digitar não filtra a lista. Mover para o BankPicker com estado do termo e filtro por nome.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/app/globals.css`

- **WEB-064** · front · baixa (linhas 924-926): Comentário desatualizado ('o bloco acima já zera as durações'). Corrigir ou apagar.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `src/components/charts/donut.tsx`

- **WEB-065** · bug · média (linhas 37-39, 75): Fatia menor que o vão (abaixo de ~0,6% do total) gera strokeDasharray negativo, que é inválido: o navegador desenha o círculo inteiro na cor dela por cima das outras (ex.: R$ 10 em R$ 5.000). Total 0 gera NaN. Usar Math.max(0, length - gap), pular valor 0 e, com total 0, desenhar só a trilha.
  - Situação: corrigido: arcos nunca negativos

### `src/components/charts/line-series.tsx`

- **WEB-066** · tipos · baixa (linhas 25): niceScale exportada sem tipo de retorno. Declarar.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `src/components/charts/primitives.tsx`

- **WEB-067** · morto · baixa (linhas 65): buildLine exportado e sem uso no repositório. Apagar.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `src/components/charts/value-bars.tsx`

- **WEB-068** · bug · média (linhas 24-37): A escala vem de fora e no histórico do teto é fixa (0.11253, teto-cards.tsx:292, com base 148): um mês acima de ~R$ 1.315 passa do topo do gráfico e a barra e o valor somem. Tirar a prop scale e calcular aqui: (base - espaço do rótulo) / maior valor (com maior valor 0, altura 0).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/components/layout/.gitkeep`

- **WEB-069** · morto · baixa: Pasta já tem arquivos; .gitkeep desnecessário.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `src/components/layout/account-menu.tsx`

- **WEB-070** · duplicação · baixa (linhas 21): badgeOf idêntico em bottom-nav.tsx:20 e sidebar.tsx:26. Mover para lib/navigation.ts.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/components/layout/app-shell.tsx`

- **WEB-071** · camada · média (linhas 1-40, 128-129): components/layout importa várias features (conversas, relatório, acesso, usuário): dependência invertida. Mover o shell para src/features/shell (ou src/app/(app)/_shell) e deixar em components só peças sem domínio. Os toasts de ?estado=erro também aparecem com login: condicionar a !live.
  - Situação: corrigido
- **WEB-072** · morto · baixa (linhas 149, 209): Apelido historyWidth só repete a constante. Usar direto.
  - Situação: corrigido

### `src/components/layout/bottom-nav.tsx`

- **WEB-073** · duplicação · baixa (linhas 20): badgeOf repetido (ver account-menu.tsx).
  - Situação: corrigido: um hook só (use-nav-badge)

### `src/components/layout/chat-sizes.ts`

- **WEB-074** · morto · baixa (linhas 11): CHAT_WIDTH_MD exportado e sem uso. Apagar.
  - Situação: corrigido

### `src/components/layout/count-up-numbers.tsx`

- **WEB-075** · bug · média (linhas 46): Só olha prefers-reduced-motion do sistema: com 'Reduzir animações' ligado em Configurações (html[data-reduce-motion]) os números continuam animando. Criar prefersReducedMotion() em lib que considere os dois e usar aqui, em use-tween.ts e em mata-art-live.tsx.
  - Situação: corrigido: prefersReducedMotion em lib/reduced-motion.ts

### `src/components/layout/history-panel.tsx`

- **WEB-076** · morto · baixa (linhas 59, 92-100): Ternário wide ? 'w-96' : HISTORY_WIDTH dá a mesma largura nos dois lados e há um fragment sem função. Simplificar.
  - Situação: corrigido

### `src/components/layout/sidebar.tsx`

- **WEB-077** · duplicação · baixa (linhas 26): badgeOf repetido (ver account-menu.tsx).
  - Situação: corrigido: um hook só (use-nav-badge)

### `src/components/layout/values-mask.tsx`

- **WEB-080** · bug · média (linhas 19-48): Guarda o texto original por nó e nunca limpa: se o React troca o texto do nó enquanto está oculto por um sem R$ ('—'), ao mostrar de novo o valor antigo volta à tela. Restaurar só se o nó ainda tiver exatamente o texto mascarado. Melhor a médio prazo: um componente <Money> que lê o store.
  - Situação: corrigido, com teste e conferido no navegador

### `src/components/states/screen-state-context.tsx`

- **WEB-081** · morto · baixa (linhas 91): WhenHasData exportado e sem uso. Apagar.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `src/components/states/state-block.tsx`

- **WEB-082** · erro · alta (linhas 17-28, 120-171): ErrorBlock, TileErrorBlock e ErrorBlocks desenham <RetryButton/> sem onClick e não têm prop de retry: em quase toda tela (só overview-cards.tsx:66 passa onClick) a API falha, a pessoa toca em 'Tentar de novo' e nada acontece. Correção única: RetryButton client que, sem onClick, chama queryClient.refetchQueries({ type: 'active', predicate: (q) => q.state.status === 'error' }) e mostra 'Tentando…' enquanto busca.
  - Situação: corrigido: sem onClick, busca de novo o que falhou

### `src/components/states/status-toast.tsx`

- **WEB-083** · erro · baixa (linhas 102-108): 'Tentar de novo' do toast de erro não tem ação (hoje o toast só aparece com ?estado=erro). Ligar ao mesmo refetch do RetryButton antes de usá-lo com dados reais.
  - Situação: corrigido: o botão refaz as consultas que falharam

### `src/components/ui/.gitkeep`

- **WEB-084** · morto · baixa: Pasta já tem arquivos; .gitkeep desnecessário.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `src/components/ui/action-list.tsx`

- **WEB-085** · morto · baixa (linhas 1-fim): Arquivo inteiro sem nenhum import, e os botões não têm onClick. Apagar.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `src/components/ui/form.tsx`

- **WEB-086** · morto · baixa (linhas 197-227): StatTile duplicado e sem uso (todas as telas importam ui/stat-tile). Apagar.
  - Situação: justificado: não é código sem uso; os dois cards têm desenhos diferentes (dt/dd de formulário e bloco de estatística)

### `src/components/ui/guara-avatar.tsx`

- **WEB-087** · camada · baixa (linhas 1): Componente de ui importa features/guara. Mover para features/guara/components (é de domínio) ou receber a imagem por prop.
  - Situação: corrigido

### `src/components/ui/guara-tip.tsx`

- **WEB-088** · camada · baixa (linhas 3): Componente de ui importa features/guara. Mover junto com guara-avatar.tsx.
  - Situação: corrigido

### `src/components/ui/mata-art-live.tsx`

- **WEB-089** · bug · baixa (linhas 23): Ignora a opção 'Reduzir animações' do app (só olha o sistema). Usar o helper único (ver count-up-numbers.tsx).
  - Situação: corrigido: prefersReducedMotion em lib/reduced-motion.ts

### `src/components/ui/mata-art.tsx`

- **WEB-090** · front · baixa (linhas 28-35): Dois blocos JSDoc seguidos, o primeiro órfão. Apagar o órfão.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `src/features/.gitkeep`

- **WEB-091** · morto · baixa: Pasta já tem arquivos; .gitkeep desnecessário.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `src/features/acesso/auth.ts`

- **WEB-107** · bug · média (linhas 157-166): `toPasswordAuthError` não trata o código `same_password` do Supabase: quem digita a senha que já usa recebe "Não conseguimos concluir agora. Tente de novo" para sempre (nova senha e /perfil/senha). Criar o código `senha-igual` com a mensagem "Escolha uma senha diferente da atual".
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-108** · bug · média (linhas 209-224): `signUpWithPassword` não confere `data.user.identities.length === 0` (resposta do Supabase para e-mail que já existe, com confirmação ligada). Se `checkEmail` falhou antes (87-97: timeout de 12 s ou 429), a pessoa vai para a tela do código e ele nunca chega. Lançar `ja-existe` nesse caso.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-109** · bug · baixa (linhas 153): `ApiError network` com o aparelho online (API fora ou CORS) vira `sem-internet` e o login manda conectar ao Wi-Fi, contra a regra comentada em `toEmailAuthError` (23-28). Usar `sem-internet` só com `navigator.onLine === false`; senão `indisponivel`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-110** · duplicação · baixa (linhas 12-39,126-168): Dois erros e dois mapeadores quase iguais (e-mail/código e senha) com os mesmos casos de rede e limite. Uma classe `AuthFlowError` com um único mapa código → mensagem.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/acesso/components/auth-parts.tsx`

- **WEB-111** · nome · baixa (linhas 81-82): Dois comentários de documentação seguidos sobre o mesmo componente; deixar só o que vale.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/acesso/components/code-form.tsx`

- **WEB-112** · bug · média (linhas 67,133,157,239): "Restam N tentativas" é um contador inventado no navegador: não reinicia ao reenviar o código e chega a "Restam 0 tentativas" sem bloquear nada (quem limita é o Supabase). Tirar o número e dizer só "Código incorreto".
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-113** · tamanho · média (linhas 40-300): `CodeForm` (~260 linhas) mistura fluxo, rede, contagem do reenvio e visual. Extrair o hook `useCodeVerification` (verificar, reenviar, timer) e o componente `CodeInputs` (as caixas dos dígitos).
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-114** · bug · baixa (linhas 116-118,181-183): `clearFlow()` roda antes de `await refresh()`: zera `flowEmail` e o efeito manda para /boas-vindas/criar enquanto a sessão ainda não resolveu (API lenta). Chamar `clearFlow` depois do refresh.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-115** · bug · baixa (linhas 160-176): `resend` não limpa o erro anterior e reinicia a contagem antes de saber se o envio deu certo. Limpar `failure` no início e reiniciar só no sucesso.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-116** · contrato · baixa (linhas 113-115): Três escritas em sequência depois do código (PATCH nome, PATCH celular, PUT CPF); a falha do nome é engolida. Juntar nome e celular num só `PATCH /v1/me` (a API já aceita os dois).
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/acesso/components/fields.tsx`

- **WEB-117** · bug · baixa (linhas 213): Colar ou autopreencher "+55 11 98765-4321" corta nos 11 primeiros dígitos ("55119876543") e acusa celular inválido. Remover o 55 inicial quando vierem 12 ou 13 dígitos.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-118** · duplicação · baixa (linhas 146-228): `CpfField` e `PhoneField` são o mesmo campo com máscara. Um `MaskedField` (máscara, validação, rótulo) e dois usos.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-119** · front · baixa (linhas 1-228): Campos usados também por perfil e onboarding: mover para `components/ui` tira a dependência perfil → acesso.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/acesso/components/legal-page.tsx`

- **WEB-120** · front · baixa (linhas imports): Importa `OnboardingShell` de features/onboarding, que por sua vez importa acesso (ciclo). Mover a moldura para `components/layout`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/acesso/components/login-form.tsx`

- **WEB-121** · bug · baixa (linhas 85-107,123): O estado `sem-internet` nunca volta para `pronto` ao reenviar: o aviso de conexão continua com internet e pode somar a outro erro. `setState("pronto")` no começo do submit.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-122** · bug · baixa (linhas 30-34): O aviso `signInHint.social` mostrado em /entrar não é limpo depois de visto (só o LoginForm limpa). Limpar também ao sair de /entrar.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/acesso/components/password-forms.tsx`

- **WEB-123** · duplicação · média (linhas 96-175): `NewPasswordForm` repete perfil/components/password-form.tsx (mesmos campos, validação, `updateUser` e tratamento de erro). Um hook `useNewPassword` (estado, validação, envio) usado pelas duas telas; cada uma mantém só o visual e o destino.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-124** · duplicação · baixa (linhas 41): Regex de e-mail repetida em signup-form.tsx:27. Uma função `isEmail` em `lib/email.ts`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-125** · bug · baixa (linhas 108-110,124-127): `clearFlow()` antes do refresh faz o efeito mandar para /entrar no meio da troca. Inverter a ordem.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/acesso/components/signup-form.tsx`

- **WEB-126** · tamanho · média (linhas 61-277): `SignUpForm` tem ~216 linhas com três etapas (e-mail, dados, senha), rede e visual. Separar uma parte por etapa e deixar o fluxo num hook.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-127** · duplicação · baixa (linhas 27,279): Regex de e-mail igual à de password-forms:41 e `PROVIDER_NAMES` repete os nomes de social-buttons.tsx:82. Usar `isEmail` e exportar os nomes de um lugar só.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/acesso/session.tsx`

- **WEB-128** · bug · alta (linhas 112-117,125-134): O Supabase emite `SIGNED_IN` a cada volta para a aba; `update()` relê o plano e, se a API não responde em ~1 min, faz `setStatus("unavailable")`: o SessionGate troca o app inteiro pela tela de erro e a pessoa perde a tela e o formulário abertos (a proteção `optimistic` só vale na 1ª leitura). Se já está `signedIn` com o mesmo usuário, não reler e ignorar `unavailable`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-129** · bug · média (linhas 93-96,112-117): Leituras simultâneas sem ordem: uma resposta antiga (ex.: `onboarding`) pode chegar depois e sobrescrever a nova (já assinou). Guardar um contador de execução e descartar a que não for a última.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-130** · camada · baixa (linhas 102): `fetch` direto a `/v1/health`, fora de `lib/api.ts` e sem timeout. Usar `apiRequest` (ou um `wakeApi()` em lib) com timeout.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-131** · front · baixa (linhas 9): acesso importa perfil/api (leitura do plano) e perfil importa acesso (ciclo). Mover a leitura de `/v1/me/plan` usada na sessão para `features/plano` ou `lib`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/alertas/components/alert-detail.tsx`

- **WEB-314** · bug · alta (linhas 71,77): Editar (e Renovar) levam a /alertas/precos/<uuid>/editar, rota que só conhece os alertas do protótipo (findPriceAlert) → notFound(): com login, editar dá 404 em qualquer alerta. Criar a edição real na rota (o mesmo formulário do cadastro, PATCH /v1/price-alerts/:id); em alerta disparado o PATCH responde 409, então Renovar deve abrir um alerta novo já preenchido (POST).
  - Situação: corrigido: edição pela API; disparado cria outro alerta do mesmo ativo
- **WEB-315** · bug · média (linhas 194): Alerta real disparado mostra hora fixa: 'passou de X às 15:12' para todo mundo, e 'passou de' também em alerta de compra (que cai). Usar alert.disparo.hora/quando e o texto pela direção.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-316** · bug · média (linhas 81-84): Botão Pausar não tem onClick e a API não tem pausa (status só active|triggered): clicar não faz nada. Esconder com login (manter no protótipo e registrar no doc 08).
  - Situação: corrigido: cancelar usa DELETE; Pausar só no protótipo (a API não pausa)
- **WEB-317** · bug · média (linhas 113-115): Alerta disparado anexa o preço do disparo como último ponto com rótulo 'hoje', mesmo disparado dias atrás; o gráfico mostra um preço de hoje errado. Marcar o ponto na data do disparo e manter o último fechamento no fim.
  - Situação: corrigido na API da tela (textos e filtro por tipo)
- **WEB-318** · bug · baixa (linhas 141,160,194): 'Celular e e-mail' e 'avisado no celular e no e-mail' são fixos: não dependem das preferências de notificação da pessoa. Dizer só 'Notificações' ou ler as preferências.
  - Situação: corrigido na API da tela (textos e filtro por tipo)
- **WEB-319** · front · baixa (linhas 105): O alvo do gráfico é lido de volta do texto formatado (replace em 'R$ 1.234,56'). Passar o número (targetPriceCents/100) no detalhe.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-320** · contrato · baixa (linhas 39): 'atraso de até 15 min' é fixo; a API pode devolver cotação mais antiga. Mostrar a hora/data de quotedAt.
  - Situação: corrigido na API da tela (textos e filtro por tipo)

### `src/features/alertas/components/category-history-chart.tsx`

- **WEB-321** · tamanho · baixa (linhas 66-197): Função única de ~130 linhas (escala, barras, rótulos e leitura) e cor fixa PAST (62). Só é usada pelo formulário de teto (protótipo): se o formulário virar real, separar escala × desenho e usar chartColors.
  - Situação: corrigido: gráfico e formulário divididos; formulário de exemplo só no protótipo

### `src/features/alertas/components/preco-screen.tsx`

- **WEB-322** · bug · alta (linhas 121-128): No diálogo 'Cancelar o alerta?', o botão de confirmar é só um ButtonLink para /alertas: não chama DELETE /v1/price-alerts/:id. Entrada: confirmar o cancelamento → alerta continua ativo, continua na lista, avisa depois e ocupa a cota do plano. Criar useRemovePriceAlert (DELETE + invalidar /v1/price-alerts e /v1/dashboard, com erro no diálogo); no protótipo segue como link.
  - Situação: corrigido: a exclusão chama a API e só então volta para a lista
- **WEB-323** · duplicação · baixa (linhas 73-114): Três árvores completas (celular, tablet, desktop) montadas ao mesmo tempo, cada uma com o seu gráfico. Uma grade só, reposicionada por CSS, resolve quase tudo.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/alertas/components/price-alert-form-page.tsx`

- **WEB-324** · bug · média (linhas 143,147-311): Protótipo do Bitcoin: fechar da edição fixo em /alertas/precos/btc e Salvar é link. É a única tela por trás de /alertas/precos/[id]/editar; com login não deve ser usada (ver alert-detail 71,77). Manter só para o protótipo.
  - Situação: corrigido: gráfico e formulário divididos; formulário de exemplo só no protótipo
- **WEB-325** · duplicação · baixa (linhas 46-90): AlertTypeOption repete DirectionOption de price-alert-live-form.tsx (49-92). Um componente só para os dois.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-326** · tamanho · baixa (linhas 147-311): Função de ~165 linhas e div vazia em 184: separar as seções ao tocar no arquivo.
  - Situação: corrigido: gráfico e formulário divididos; formulário de exemplo só no protótipo

### `src/features/alertas/components/price-alert-live-form.tsx`

- **WEB-327** · tamanho · média (linhas 99-365): Um componente de ~266 linhas com busca de cotação, validação, mutação, cálculo de distância e visual. Extrair um hook (estado, validação e POST) e as seções do formulário; o mesmo formulário serve à edição que falta.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-328** · erro · média (linhas 109-125): A cotação é buscada a cada tecla do ticker (normalizeTicker aceita 1 a 20 caracteres: 'P','PE','PET','PETR','PETR4' = 5 chamadas de cotação). Atrasar o ticker (~300 ms) antes de useB3Asset/useAssetQuote.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-329** · front · baixa (linhas 116-117,289-293,334-336): Distância até o alvo calculada e formatada duas vezes. É prévia de digitação (pode ficar no front), mas com uma função só.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-330** · tipos · baixa (linhas 245): `event.target.value as UsMic`: procurar em US_EXCHANGES em vez de forçar o tipo.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/alertas/components/price-history-chart.tsx`

- **WEB-331** · bug · baixa (linhas 139,171): Protótipo: rect com altura negativa se o preço passa do alvo, e rótulo 'Alerta de venda' fixo também em compra. Usar Math.abs/min e o rótulo pela direção se for reaproveitado na tela real.
  - Situação: corrigido: gráfico e formulário divididos; formulário de exemplo só no protótipo

### `src/features/alertas/components/target-line-chart.tsx`

- **WEB-332** · bug · alta (linhas 33-36): Com um preço só, x() divide por zero (prices.length-1=0) → NaN: linha e área somem ('MNaN,…'). Acontece em TODO alerta ativo dos EUA (sem histórico) e da B3 no plano Básico (history exige ASSET_PAGE → 403, sobra só o preço atual). Com menos de 2 pontos, desenhar só o ponto e o alvo ou o aviso 'Sem histórico'.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-333** · bug · alta (linhas 39-44): Datas do eixo são do protótipo ('24/08', '03/09', '13/09') e aparecem no alerta real em qualquer época; os índices 10 e 20 saem do gráfico com menos de 21 pontos. Receber as datas dos pontos (API manda `date`) e escolher os rótulos que cabem.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-334** · front · baixa (linhas 57-86): Cores escritas à mão em vez de chartColors.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/alertas/live.test.ts`

- **WEB-335** · bug · baixa: O caso EUA confere `precos:[350.79]` e passa, mas é o que quebra o gráfico. Acrescentar teste de TargetLineChart com 1 ponto.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/alertas/live.ts`

- **WEB-336** · bug · média (linhas 88-104,131): Histórico de avisos = 20 últimas notificações filtradas por tipo no front. Entrada: 20 notificações seguidas de outros tipos (sincronização, relatório) → 'histórico' vazio com avisos existentes. API: GET /v1/notifications aceitar `type` (lista); hoje só aceita `unread`, cursor e limit.
  - Situação: corrigido na API da tela (textos e filtro por tipo)
- **WEB-337** · front · média (linhas 82-83,176-188): Progresso até o alvo (100 − |distancePct|), distância em R$, mínima, máxima e faixa dos 30 dias calculados aqui. A API já manda distanceCents (falta declarar no schema). Falta na API: `progressPct` no item e, em GET /price-alerts/:id, `history{points[{date,priceCents}],minCents,maxCents}` de 30 dias (sem depender de ASSET_PAGE).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-338** · front · baixa (linhas 122,268): Filtra status active no front; a API já tem GET /price-alerts?status=active.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-339** · front · média (linhas 219-260): Cascata alerta → histórico de mercado em duas idas (e useQueries com uma consulta só). Resolvida com o histórico dentro de /price-alerts/:id.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-340** · camada · média (linhas 6-7): Importa de features/gastos (tetos). Os formatos comuns devem ir para um lugar comum (lib) ou a tela Alertas compor as duas features.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-341** · tipos · baixa (linhas 149): `results.map(...) as [...]` perde a checagem: desestruturar o retorno de useQueries (já é tupla tipada).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-342** · bug · baixa (linhas 197): 'agora' mostra só 'às HH:mm' mesmo com cotação de dias atrás. Incluir o dia quando não for hoje.
  - Situação: corrigido na API da tela (textos e filtro por tipo)

### `src/features/alocacao/components/allocation-parts.tsx`

- **WEB-343** · camada · média (linhas 1-445): TargetBar e TargetNumbers são usados na tela real, mas moram no arquivo do protótipo de 5 grupos, que importa ../context e ../prototype: os dados de exemplo vão para o bundle real. Mover os dois para target-bar.tsx.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-344** · morto · baixa: GroupBarList, GroupDetailsList, GroupLegend, GroupBarHeading, PortfolioVsTarget, TargetDonutWithList, TargetGapList, OffTargetNote e AllocationStatTiles não são importados por ninguém. São do design futuro: o doc 08 diz que ficam no commit db0c927^; ou apagar com essa referência ou registrar que ficam aqui (decisão do dono do produto).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-345** · front · baixa (linhas 184-185): Recalcula atual − alvo; a API já manda differencePp.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/alocacao/components/allocation-summary.tsx`

- **WEB-346** · morto · baixa (linhas 1-fim): AllocationSummary não é importado por ninguém (grep). Mesmo caso do protótipo de 5 grupos: decidir junto com allocation-parts e anotar no doc 08.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-347** · duplicação · baixa (linhas 21): Formatador pct repete format.ts.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/alocacao/components/class-allocation.tsx`

- **WEB-348** · front · média (linhas 290-310): ClassGapList calcula o alvo em reais (valor − distância) e escolhe 'faltam'/'acima'. Falta em GET /investments/allocation: `targetCents` e `differenceCents` por item (status já vem).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-349** · bug · baixa (linhas 299-303): No alvo exato mostra 'R$ 0,00 acima'. Tratar zero/aligned como 'no alvo'.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-350** · contrato · baixa (linhas 257): '2 p.p.' é a tolerância da API (ALIGNED_TOLERANCE_PP) escrita no texto. API devolver `tolerancePp`.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-351** · front · baixa (linhas 218): formatDiff(...).replace('+','') desfaz a formatação: função com opção de sinal.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-352** · tamanho · baixa (linhas 1-391): Oito componentes em 391 linhas; ProfileTargetCard (366) pode sair para o arquivo da tela de perfis.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/alocacao/context.tsx`

- **WEB-353** · morto · baixa (linhas 12-20): AlocacaoDataProvider não é usado em lugar nenhum: o contexto só devolve o exemplo. Os componentes do protótipo podem importar o exemplo direto (junto com a decisão de allocation-parts).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-354** · nome · baixa (linhas 8): PortfolioAllocation tem o mesmo nome de live.ts com outra forma: PrototypeAllocation.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/alocacao/format.ts`

- **WEB-355** · front · baixa (linhas diffColor): A cor repete o limite de 2 p.p. da API; receber `status` (aligned/above/below) e só mapear para a cor.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/alocacao/live.ts`

- **WEB-356** · front · média (linhas 130): distanciaCents = valor − investido×alvo calculado no front. Falta na API: `differenceCents` (e `targetCents`) em cada item de /investments/allocation.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-357** · front · média (linhas 135-145): Junta /investments/allocation com /investor-profile só para nome e data do perfil, e filtra/ordena as classes fora do alvo. API devolver `profile{type,label,answeredAt}` e `offTarget[]` (ou items já com ordem e contagem).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-358** · contrato · baixa (linhas 157-176,211-216): Carregando usa números inventados (25%/25%, perfil 'moderate'). A regra é '—': `atual`/`alvo` null no estado vazio e o visual tratar null.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-359** · duplicação · baixa (linhas 149-154): PLACEHOLDER_NAME repete CLASS_NAME de ativo/live.ts (34): um mapa só, aqui.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-360** · front · baixa (linhas 226): useProfileTargets faz parse duas vezes (sobrescreve o select de apiQuery) a cada render, porque a função do select é nova. Transformar fora do select ou com função estável.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/assinaturas/components/billing-calendar-screen.tsx`

- **WEB-205** · bug · média (linhas 162, 245): 'já cobrada' é decidido só por dia < hoje, sem olhar lastChargeOn: cobrança atrasada ou assinatura nova aparece como cobrada. Usar o status da cobrança vindo da API (charged/expected/late); até lá, só dizer 'já cobrada' quando lastChargeOn cair no mês mostrado.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-206** · front · média (linhas 46-49, 139, 211-238): Agrupa por dia e monta mês, total e rótulos no componente. Passar para GET /v1/subscriptions/calendar?month= (dias com itens e total, total do mês) e só renderizar.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/assinaturas/components/billing-calendar.tsx`

- **WEB-207** · duplicação · baixa (linhas 13-14): Mesmo agrupamento de cobranças por dia do billing-calendar-screen. Receber os dias já agrupados por prop (some com o endpoint de calendário).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/assinaturas/components/subscription-detail-list.tsx`

- **WEB-208** · bug · média (linhas 28): Ao marcar 'não é assinatura' invalida só /v1/subscriptions e /v1/dashboard; a projeção (/v1/planned-expenses/projection) soma as assinaturas ativas e fica velha por até 5 min. Acrescentar '/v1/planned-expenses' ao invalidateApi.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-209** · camada · baixa (linhas 19-30): Mutação dentro do componente visual. Mover para um hook useIgnoreSubscription(id) em assinaturas/live.ts e usar também no botão morto do subscription-detail-screen; `failed` vira ignore.isError.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/assinaturas/components/subscription-detail-screen.tsx`

- **WEB-210** · bug · alta (linhas 195-198): Botão 'Não é assinatura' sem onClick: não faz nada. Ligar à mesma mutação PATCH /v1/subscriptions/:id {status:'ignored'} do subscription-detail-list (hook compartilhado), com pendente e erro.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-211** · bug · média (linhas 106-107): O texto do aumento diz sempre 'por mês', também em assinatura anual. Usar 'por ano' quando o período for anual (item.periodo).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-212** · tipos · baixa (linhas 22-28, 258): `Extras` repete à mão o retorno extra de toSubscriptionDetail. Exportar um tipo único do live.ts e usar aqui.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/assinaturas/components/subscription-stats.tsx`

- **WEB-213** · morto · baixa (linhas 7): Reexport de SubscriptionStatsData sem nenhum import (grep). Remover a linha; quem precisa importa de ../types.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/assinaturas/live.ts`

- **WEB-214** · camada · alta (linhas 278-290, 378-395): O histórico da assinatura é achado por busca de texto do nome (q=detectedName + includes), limit=100 sem seguir o cursor: 'Uber' pega 'Uber Eats', e nome diferente do extrato dá histórico vazio. A API já tem merchantKey: criar GET /v1/subscriptions/:id com charges[], history6m[] e nextCharge, e usar só ela no detalhe.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-215** · front · alta (linhas 86-106, 150-184, 216-243): Calcula no front: ordem pela próxima cobrança, total anual (mensal*12), média, meses do calendário e nota da quinzena. Devolver em GET /v1/subscriptions: activeCount, yearlyTotalCents e a média; e o calendário em GET /v1/subscriptions/calendar?month=.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-216** · front · média (linhas 189-214, 292-375): Escolhe a dica (maior aumento) e monta o detalhe (toSubscriptionDetail, 84 linhas: soma por mês, total de 6 meses, aumento*12). Devolver na API priceIncrease.diffCents/yearlyDiffCents, yearlyAmountCents, sixMonthTotalCents; no front fica só texto e formatação.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-217** · camada · média (linhas 110-134): Junta nome de conta e de categoria buscando /v1/accounts e /v1/categories. A API deve mandar categoryName e accountLabel em cada assinatura; tira 2 chamadas da tela.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-218** · bug · média (linhas 292-318): Mês sem lançamento liberado pelo plano (Básico só tem 3 meses em /v1/transactions) entra como R$ 0,00 no histórico e no total de 6 meses. Ausente deve ser null ('—'), com o histórico vindo da API já recortado pelo plano.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-219** · bug · baixa (linhas 381-398): O detalhe só procura na lista de ativas: link de assinatura parada ou recém-ignorada mostra 'não encontrada'. Resolve com GET /v1/subscriptions/:id.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-220** · front · baixa (linhas 6-13): Importa schemas e rótulos da feature gastos. Mover accountLabel/categoryNames/AccountsSchema para src/lib (ou somem quando a API mandar os nomes).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/ativo/components/asset-dialogs.tsx`

- **WEB-361** · bug · baixa (linhas 58): String(Number(quantity)): 0,00000001 BTC vira '1e-8' no campo e a leitura recusa ao salvar. Usar o texto decimal da API sem os zeros do fim.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-362** · duplicação · baixa (linhas 25,30,229-253): errorText/moneyText repetem bens/belonging-form.tsx e o campo Data aparece duas vezes: mover os dois helpers para lib e extrair o campo.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-363** · tamanho · baixa (linhas MovementDialog): ~117 linhas com formulário, validação e mutação: extrair o hook.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/ativo/components/asset-panels.tsx`

- **WEB-364** · camada · média (linhas 111-217): QuotePanel busca histórico, calcula período, formata e desenha. Mesma lógica em grafico-screen.tsx: um hook useAssetHistoryView(range) e o painel só visual.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-365** · tamanho · baixa (linhas 1-357): Nove componentes num arquivo: um por painel ao tocar neles.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-366** · camada · baixa (linhas 15): Importa RiskBadge de features/investimentos: selo comum, mover para components/ui.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/ativo/facts.test.ts`

- **WEB-367** · contrato · baixa: Usa source/valuationSource 'open_finance'; a API manda source 'malvo' e valuationSource 'quote'|'institution'|'manual'. Usar valores reais no teste.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/ativo/facts.ts`

- **WEB-368** · front · média (linhas 30-37): Monta no front o texto da taxa ('110% do CDI', 'IPCA + 6%') e os rótulos de tipo, classe, bolsa e origem. API devolver na posição: `instrumentLabel`, `assetClassLabel`, `exchangeLabel` e `rateLabel` (os rótulos já existem no shared).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-369** · camada · baixa (linhas 4-7): Importa de três outras features; some com os rótulos vindo da API.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/ativo/live.ts`

- **WEB-370** · tamanho · média (linhas 1-601): 601 linhas com schemas, montagem, formatação e hooks: separar schemas.ts, view.ts e queries.ts.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-371** · front · média (linhas 451-468): periodStats e toHistoryPoints calculam variação, máxima e mínima e tiram fechamentos nulos. Falta em GET /market/assets/:symbol/history: `changePct`, `minCents`, `maxCents` e pontos sem null.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-372** · front · média (linhas 352-368): Posição do preço na faixa de 52 semanas calculada aqui. API: `week52.positionPct` em quote.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-373** · front · média (linhas 217-277): Rótulos (tipo, classe, bolsa, origem), descrição e sinal do ganho montados aqui e de novo em investimentos/live.ts e posicoes.ts. Com os rótulos da API, um formatador só.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-374** · camada · média (linhas 7-16): Importa alocacao, investimentos e mercado, e investimentos/duplicates.ts importa daqui (dependência nos dois sentidos). Schema da posição deve morar num lugar só, neutro.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-375** · duplicação · baixa (linhas 29,473): UUID e retry repetidos em bens/live.ts (17,110): mover para lib.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-376** · bug · baixa (linhas 155): Percentual negativo usa '-' ASCII e o ganho usa '−': padronizar com signed().
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/bens/components/asset-form-parts.tsx`

- **WEB-377** · nome · baixa (linhas 1): Só contém NetWorthPreview: renomear para net-worth-preview.tsx.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/bens/components/belonging-form.tsx`

- **WEB-378** · front · baixa (linhas 163-165,204-213): Líquido e patrimônio depois do cadastro calculados na digitação. É prévia: aceitável no front; juntar numa função só.
  - Situação: justificado: filtro, busca e prévia de digitação ficam no front (resposta imediata sobre a lista já carregada); a API recalcula tudo ao salvar
- **WEB-379** · duplicação · baixa (linhas 30,237): errorText/moneyText repetidos de ativo/asset-dialogs.tsx: mover para lib.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-380** · camada · baixa (linhas 1-fim): Hook, campos e tela no mesmo arquivo (a tela do bem importa o hook daqui): separar use-belonging-fields.ts.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/bens/live.ts`

- **WEB-381** · front · média (linhas 80-84,96-99): Calcula % do patrimônio (exige buscar também /investments/summary) e % já quitado, com arredondamento e limites. Falta em GET /belongings/:id: `netWorthSharePct`, `paidPct` e `financed`.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-382** · duplicação · baixa (linhas 17,110): UUID e retry repetidos de ativo/live.ts.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/conversas/api.ts`

- **WEB-132** · tipos · baixa (linhas 101,126): `as \`/v1/${string}\``para montar o caminho com cursor. Um`withCursor(path, cursor)`tipado resolve os dois casos sem`as`.
  - Situação: corrigido
- **WEB-133** · camada · baixa (linhas 137-138): `inReadingOrder` inverte a página de mensagens. A API pode devolver cada página de `GET /v1/chat/conversations/:id/messages` já em ordem de leitura (o cursor continua indo para trás).
  - Situação: justificado: a página da mais nova para a mais antiga é o contrato que o app mobile também usa

### `src/features/conversas/components/chat-composer.tsx`

- **WEB-134** · morto · baixa (linhas exports): `QUICK_PROMPTS` e `promptClass` são exportados mas só usados no arquivo: tirar o `export`.
  - Situação: corrigido

### `src/features/conversas/components/chat-thread.tsx`

- **WEB-135** · bug · média (linhas 202): `messages.isError` troca a conversa já carregada pelo erro quando falha um refetch ou o "Ver mensagens anteriores" (o TanStack mantém `data`). Usar `isError && !data` e mostrar a falha da página anterior no próprio botão.
  - Situação: corrigido
- **WEB-136** · bug · média (linhas 252-258): `useThreadTick` usa a contagem de mensagens: carregar as anteriores muda a contagem e a lista rola para o fim (conversation-view:73-76 e o painel do chat). Usar o id da última mensagem + o texto em andamento.
  - Situação: corrigido
- **WEB-137** · bug · baixa (linhas 195): Sem `live` a query fica desabilitada e `isPending` não termina: "Carregando…" para sempre. Mostrar o estado de erro (regra do CLAUDE.md para telas só de API).
  - Situação: corrigido
- **WEB-138** · morto · baixa (linhas 130-162): `UnsentMessageFor` só repassa props. Juntar ao componente que o chama.
  - Situação: corrigido

### `src/features/conversas/components/conversation-actions.tsx`

- **WEB-139** · front · baixa (linhas 69-121,217): O menu usa `aria-modal` sem prender o foco (trocar por `role=menu` sem modal), e em `ExitFullscreenButton` o `history.length > 1` + `back()` sai do site quando a conversa foi aberta por link externo: usar `back()` só se a tela anterior era do app, senão `/`.
  - Situação: corrigido

### `src/features/conversas/components/conversation-list.tsx`

- **WEB-140** · bug · média (linhas 117): Mesmo caso de chat-thread:202: um refetch ou "carregar mais" que falha esconde a lista já carregada. `isError && !data`.
  - Situação: corrigido
- **WEB-141** · bug · baixa (linhas 115-116): Sem `live` carrega para sempre. Mostrar o estado de erro.
  - Situação: corrigido
- **WEB-142** · duplicação · baixa (linhas 100): O mínimo de 2 letras da busca está aqui e em api.ts:149. Uma constante exportada de api.ts.
  - Situação: corrigido

### `src/features/conversas/components/conversation-view.tsx`

- **WEB-143** · bug · média (linhas 70): `onCreated` faz `router.replace("/conversas/<id>")` mesmo se a pessoa já saiu da tela enquanto a conversa era criada (stream.ts:166-184): ela é puxada de volta. Ignorar quando o componente já desmontou.
  - Situação: corrigido

### `src/features/conversas/components/message-composer.tsx`

- **WEB-144** · bug · baixa (linhas 71-80): O campo limpa o texto antes de saber se o envio foi aceito; com outra pergunta pendente, `useChatSend` volta calado (stream.ts:154) e o texto se perde. `send` devolver `boolean` e só limpar no `true`.
  - Situação: corrigido

### `src/features/conversas/components/messages.tsx`

- **WEB-145** · morto · baixa (linhas 89-92): `MessageText` e as props `tag`, `tagTone` e `avatarSize` de `GuaraMessage` não têm uso (grep em src). Remover.
  - Situação: corrigido

### `src/features/conversas/components/rich-text.tsx`

- **WEB-146** · bug · baixa (linhas 19-29,89-105): Lista numerada com linha em branco ou marcadores entre os itens vira várias `<ol>`, todas começando em 1. Guardar o número lido e passar em `start`.
  - Situação: corrigido

### `src/features/conversas/components/thread-parts.tsx`

- **WEB-147** · morto · baixa (linhas 42-77): `ReplyText`, `ReplySuggestions` e a prop `role` de `GuaraReply` não têm uso (grep em src). Remover.
  - Situação: corrigido

### `src/features/conversas/format.ts`

- **WEB-148** · camada · média (linhas 19-56): `groupConversations`/`groupTitle` agrupam por período (hoje, ontem, 7 dias, mês) e `whenLabel`/`startedLabel` formatam as datas de `GET /v1/chat/conversations`. A API deve devolver em cada conversa `group: {key, label}`, `whenLabel` e `startedLabel` (dia em America/Sao_Paulo).
  - Situação: corrigido
- **WEB-149** · contrato · média (linhas 59-74): `TOOL_LABELS` repete a lista de tools do assistente da API; tool nova aparece como "seus dados". A API deve mandar `label` no evento SSE `tool` e no bloco `tool_call` das mensagens.
  - Situação: corrigido
- **WEB-150** · bug · baixa (linhas 46,55): Conversa de outro ano aparece sem o ano ("12 mar"). Resolver junto com o rótulo vindo da API.
  - Situação: corrigido

### `src/features/conversas/stream.ts`

- **WEB-151** · erro · alta (linhas 108-128): Quando o evento `error` (ou queda de rede) chega depois de a pergunta já estar gravada, o erro é engolido: a pergunta fica sem resposta e sem aviso nem "Tentar de novo". Manter o turno em estado de falha com o motivo mesmo quando `saved.length > 0`.
  - Situação: corrigido
- **WEB-152** · bug · média (linhas 115-135): "Parar a resposta" aborta e refaz o GET na hora, mas a API ainda está gravando a mensagem `interrupted`: a parte já escrita some até outro refetch, e uma nova pergunta imediata pode levar 409 (lock da mensagem anterior). Manter o texto parcial até a lista trazer a resposta e repetir a leitura com uma espera curta.
  - Situação: corrigido

### `src/features/gastos/components/categoria-screen.tsx`

- **WEB-221** · bug · média (linhas 66): SearchField sem value nem onValueChange: digitar não filtra nada. Ligar ao filtro (q da API) ou tirar o campo até existir.
  - Situação: corrigido: busca filtra a lista; avisos conferem o mês da tela e o teto total
- **WEB-222** · front · baixa (linhas 32-38): useEffect copia o mês da URL para estado. Ler useSearchParams direto em componente dentro de Suspense.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-223** · duplicação · baixa (linhas 64-65): Capitaliza o mês à mão; usar labelsOfMonth de lib/live-format.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/components/category-breakdown.tsx`

- **WEB-224** · front · média (linhas 34-40): Soma o total e calcula a porcentagem de 'Outros' no componente. A API deve devolver a fatia pronta (ex.: other {spentCents, sharePct}) em /v1/insights/spending.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/components/category-budget-list.tsx`

- **WEB-225** · bug · média (linhas 14): Cor por tetoTone (70/85%) enquanto a API classifica por 80/100% (status). Com 74% um lugar mostra atenção e outro não. Receber o status da API e mapear ok/attention/exceeded para a cor, sem recalcular faixa.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/components/category-ledger.tsx`

- **WEB-226** · bug · média (linhas 24): A variação sai sempre em vermelho, mesmo quando o gasto caiu. Escolher o tom pelo sinal de changePct.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-227** · bug · média (linhas 87-92): 'Ver os N lançamentos' abre a lista completa do mês atual, sem a categoria nem o mês escolhidos. Levar os filtros na URL (?categoria=&mes=) e lê-los em /gastos/lancamentos com useSearchParams em Suspense.
  - Situação: corrigido em parte: o botão agora diz o que faz (Ver todos os lançamentos); filtro por categoria e mês na lista está em pendencias.md
- **WEB-228** · bug · baixa (linhas 16, 74, 90): '1 lançamentos' e reserva `?? "setembro"` com dado real. Tratar o singular e usar o mês da resposta.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/components/chart-labels.test.ts`

- **WEB-229** · camada · baixa (linhas 3): Testa uma função da feature inicio dentro de gastos. Mover o caso para src/features/inicio/components/cash-flow-chart.test.ts.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/components/lancamento-screen.tsx`

- **WEB-230** · bug · média (linhas 83, 106): OffPatternCheck só existe enquanto anomalyId não é null; ao responder, o refetch o zera e o bloco some antes de a pessoa ler a orientação. Correção junto com transaction-detail.tsx: guardar aqui a anomalia respondida.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/components/lancamentos-screen.tsx`

- **WEB-231** · bug · alta (linhas 95-103, 147-163): No celular, com erro da API, days vem vazio e o TransactionBrowser cai no FilterEmptyBlock: aparece 'Nenhum lançamento.' em vez do aviso de erro (falha vista como ausência de dados). Quando failed, renderizar <ErrorBlock /> no lugar da lista.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-232** · bug · baixa (linhas 214): 'Sobrou -R$ x' com saldo negativo. Usar 'Faltou R$ x' como nos textos do Início.
  - Situação: corrigido (textos e links do Início e dos lançamentos)

### `src/features/gastos/components/list-filters.tsx`

- **WEB-233** · bug · média (linhas 49-69): Os menus Período, Categorias e 'Saídas e entradas' não abrem nem filtram. Ligar aos filtros que GET /v1/transactions já aceita (from/to, categoryId, direction) ou escondê-los até lá.
  - Situação: a busca e o filtro por banco funcionam; os três menus continuam só com a aparência do design, registrado em pendencias.md
- **WEB-234** · morto · baixa (linhas 12): `banks` (Nubank, Itaú) não é importado por ninguém (grep). Remover.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-235** · front · baixa (linhas 25-30): Estado próprio duplicado com value/onChange. Os usos passam os dois: deixar só controlado.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/components/month-forecast.tsx`

- **WEB-236** · front · média (linhas 16, 57, 67): Porcentagens da previsão e do limite calculadas no componente. Receber prontas da API junto com a previsão do mês.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-237** · duplicação · baixa (linhas 7-8): Formatador `reais` próprio; usar formatWhole.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/components/spending-charts.tsx`

- **WEB-238** · tamanho · média (linhas 58-202, 276-402, 413-487): Três gráficos independentes em 487 linhas (o de ritmo com ~145). Separar em pace-chart, monthly-chart e weekday-chart.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-239** · front · baixa (linhas 289-291, 426-429): Descobre o maior mês e os 2 maiores dias da semana no render. Marcar isso no dado (API ou live.ts).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/components/teto-cards.tsx`

- **WEB-240** · bug · alta (linhas 95, 111): 'Setembro · N tetos ativos' e '· setembro' fixos também com dados reais. Receber o mês da view (view.mes) por prop.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-241** · bug · alta (linhas 292): scale={0.11253} fixo com base=148: um mês de R$ 5.000 dá barra de ~562 px e sai do card; quebra a regra 'escalas seguem o dado'. Calcular a escala pelo maior valor entre histórico e teto.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-242** · bug · média (linhas 214-225): Legenda e marcos falam em 70%, mas a API avisa em 80% e 100%. Usar as faixas da API.
  - Situação: justificado: depende de decisão do produto, registrado em pendencias.md
- **WEB-243** · tipos · média (linhas 205, 280): Converte texto já formatado ('R$ 1.000,00') de volta em número. Passar limitCents/spentCents na view e formatar só na exibição.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-244** · front · baixa (linhas 13, 248): Dados do protótipo como valor padrão de prop num componente usado com dados reais: esquecer a prop mostra exemplo. Tornar a prop obrigatória e passar o exemplo só pelo protótipo.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/components/teto-form-page.tsx`

- **WEB-245** · bug · alta (linhas 27-48, 71-164, 279, 350, 379, 388): Formulário inteiro de exemplo (Alimentação, R$ 742,18, média R$ 910) mesmo com login, e 'Salvar teto' é só link para /alertas: nada é salvo. Manter a tela e ligá-la: categorias de /v1/categories, POST /v1/budgets {categoryId, limitCents} ao criar e PATCH /v1/budgets/:id ao editar, prévia com gasto/média/histórico da API.
  - Situação: corrigido: teto criado e editado pela API (formulário com prévia da API)
- **WEB-246** · contrato · média (linhas 27-31, 86-101): Avisos configuráveis em R$ 500/700 não existem na API, que só tem as faixas fixas 80% e 100%. Mostrar os dois avisos fixos ou acrescentar noticeBands ao contrato de budgets.
  - Situação: corrigido: o formulário mostra os dois avisos que existem (80% e 100%); avisos configuráveis estão em pendencias.md
- **WEB-247** · camada · baixa (linhas 21-24): Importa o gráfico da feature alertas; mover CategoryHistoryChart para gastos ou components/charts.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/components/teto-screen.tsx`

- **WEB-248** · bug · alta (linhas 269-278): 'Excluir teto' na confirmação é só um link: não chama DELETE /v1/budgets/:id e o teto continua. Criar useRemoveBudget em live-tetos.ts, invalidar /v1/budgets e /v1/dashboard e só então voltar.
  - Situação: corrigido: a exclusão chama a API e só então volta para a lista
- **WEB-249** · bug · alta (linhas 26-30): 'Editar teto' leva o uuid real a /alertas/tetos/[id]/editar, cuja página usa findTeto do protótipo: com login dá 404. Buscar o teto real na tela de edição e deixar findTeto só para o protótipo.
  - Situação: corrigido: teto criado e editado pela API (formulário com prévia da API)
- **WEB-250** · bug · média (linhas 50-51): replace(',00','') + \D transforma um teto de R$ 1.234,56 em 123456, e nenhum mês aparece como estourado. Usar limitCents numérico.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-251** · front · média (linhas 49-83): Média de 3 meses, meses estourados e dicionário de meses calculados no componente (repete MONTHS). Vir da API: averageCents e exceeded por mês.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/components/tetos-screen.tsx`

- **WEB-252** · bug · alta (linhas 61-66, 68-92): Com login e sem nenhum teto, a tela vazia mostra dados inventados ('Alimentação teve média de R$ 910', 'Nubank e do Itaú'). Mostrar texto neutro ou a sugestão vinda da API; o exemplo só no protótipo.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-253** · front · média (linhas 115-119): Escolhe o teto mais apertado filtrando e ordenando no componente. Devolver tightestBudgetId em /v1/budgets/summary.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/components/transaction-browser.tsx`

- **WEB-254** · bug · alta (linhas 16-28, 94-103): Busca e banco filtram só as páginas já carregadas (100 por vez) e, sem achado, o 'Carregar mais' some: lançamento mais antigo do mês parece não existir. Mandar q (2 a 60 letras) e accountId ao GET /v1/transactions. Falta na API filtro por instituição (accountId aceita um só): aceitar lista de contas.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-255** · bug · média (linhas 19-26): O total do dia continua o do dia inteiro depois de filtrar. Usar o total devolvido pela API para o filtro, ou escondê-lo com filtro ativo.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-256** · bug · baixa (linhas 23): startsWith no rótulo da conta mistura bancos de mesmo prefixo. Comparar por id da conta/instituição.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/components/transaction-detail.tsx`

- **WEB-257** · bug · média (linhas 54-91): Depois de 'Não reconheço', /v1/anomalies é buscado de novo, anomaliaId vira null (live-ledger 426-435) e o componente some: a orientação 'Fale com o seu banco' quase não é vista. Manter a resposta na tela e mostrar o campo `guidance` que a API já devolve, no lugar do texto fixo da linha 87.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/components/view-mode-toggle.tsx`

- **WEB-258** · morto · baixa (linhas 14): ViewModeToggle não é importado por ninguém (grep; só citado em docs/ux/README.md). Registrar em docs/contexto/08-funcionalidades-futuras.md se ainda for planejado e então remover; senão, remover e corrigir o doc.
  - Situação: corrigido: componente sem uso removido e docs/ux/README.md atualizado

### `src/features/gastos/lancamentos-context.tsx`

- **WEB-259** · duplicação · baixa (linhas 28): 'Todos os bancos' escrito aqui, em live-lancamentos.ts:98 e em list-filters.tsx:11. Usar a constante ALL_BANKS.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/lancamentos.ts`

- **WEB-260** · duplicação · baixa (linhas 65-78): Formatador de total próprio, e parseAmount (texto para número) só serve ao protótipo. Usar lib/format e mover parseAmount para prototype.ts.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/live-lancamentos.ts`

- **WEB-261** · bug · média (linhas 124): queryKey ['gastos','lancamentos',…] fica fora do invalidateApi (que só mexe no escopo 'api'): depois de trocar a categoria, a lista mostra a antiga enquanto o cache valer. Usar o prefixo ['api','/v1/transactions?…'] na chave da consulta infinita.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-262** · front · alta (linhas 77-109): Conta lançamentos, ordena categorias, corta top 5, soma 'outros' e acha bancos no front. A API deve devolver count, topCategories (5) e other {spentCents, sharePct}.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-263** · bug · baixa (linhas 95): Mostra anomalies.data[0], que pode ser de outro mês. Filtrar pela data do mês da tela (ou filtro month em /v1/anomalies).
  - Situação: corrigido: busca filtra a lista; avisos conferem o mês da tela e o teto total

### `src/features/gastos/live-ledger.ts`

- **WEB-264** · camada · alta (linhas 101-174): Junta conta, categoria e anomalia de 4 respostas e soma cada dia no front. A API deve devolver em cada lançamento categoryName, topCategoryId, accountLabel e anomalyId, e o total por dia.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-265** · bug · média (linhas 158): O total do dia soma todo tipo (transferência entre contas próprias, pagamento de fatura), diferente da regra de gasto/receita da API (shared/spending), e é parcial no último dia da página. Usar o total diário da API.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-266** · bug · média (linhas 194-201, 242, 267): limit=100 e nextCursor ignorado: categoria com mais de 100 lançamentos é cortada sem aviso, e a contagem por subcategoria é só da página. Paginar e receber count por subcategoria (a API hoje só manda spentCents nas subcategorias).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-267** · bug · média (linhas 339, 364-367): 'Não entra em nenhum teto' ignora o teto total (categoryId null), que vale para toda compra. Só mostrar se não houver nem teto da categoria nem total.
  - Situação: corrigido: busca filtra a lista; avisos conferem o mês da tela e o teto total
- **WEB-268** · front · média (linhas 188-247): Porcentagens, ordem e texto da nota da categoria calculados no front. Devolver em /insights/spending/categories/:id: sharePct, averageCents, changePct, subcategories[] com count e sharePct, e budget.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-269** · duplicação · baixa (linhas 118, 306): A mesma lista de dias da semana duas vezes. Deixar uma.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/gastos/live-tetos.ts`

- **WEB-270** · bug · alta (linhas 147-160): Pede /insights/spending dos 5 meses anteriores; no plano Básico a API responde 403 PLAN_LIMIT_REACHED (insights.controller:54, assertMonth) e uma falha derruba tudo: quem é Básico nunca abre os tetos, embora o plano dê 2. Buscar o histórico em endpoint que recorte pelo plano; até lá, tratar o mês bloqueado como ausente e seguir.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-271** · front · alta (linhas 28-31): Regra de status própria (perto a partir de 70%) contra a da API (attention 80%, exceeded 100%). Usar item.status.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-272** · camada · alta (linhas 43-138, 147-163): 7 chamadas e ~95 linhas para montar histórico, totais, meses anteriores e avisos. GET /v1/budgets/summary deve devolver totals {count, spentCents, limitCents, usedPct}, items[].history (6 meses, null onde o plano não mostra), notices [{pct, amountCents, sentAt}] e resetsOn.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-273** · bug · média (linhas 50): Filtra categoryId null: o teto total do mês nunca aparece na lista, nem na soma. Mostrar como 'Gasto do mês'.
  - Situação: justificado: depende de decisão do produto, registrado em pendencias.md
- **WEB-274** · bug · média (linhas 107-124): Meses anteriores são julgados com o limite de hoje: mudar o teto muda o passado. A API precisa guardar o limite vigente em cada mês; sem isso, dizer 'com o teto atual'.
  - Situação: justificado: depende de decisão do produto, registrado em pendencias.md

### `src/features/gastos/live.ts`

- **WEB-275** · bug · alta (linhas 493-497, 524-528): gastosPaths sempre pede o diário dos 3 meses anteriores; no plano Básico a API responde 403 (insights.controller:69) e, como qualquer falha vira erro da tela, Gastos inteiro mostra erro nesse plano. O seletor também oferece 12 meses bloqueados. Tratar plan_limit_reached como bloco sem dado e limitar o seletor ao plano; de vez, um endpoint da tela que recorte pelo plano.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-276** · camada · alta (linhas 144-293, 303-427, 430-470): 11 chamadas e ~500 linhas de conta: acumulado diário, comparação no mesmo dia, média, previsão, dia da semana, top 5 e rodapés. Criar um endpoint da tela (ex.: GET /v1/insights/spending/overview?month=) com os blocos listados em W3-telas.md; no front ficam escala do gráfico e textos.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-277** · front · alta (linhas 214-219): Previsão própria do mês (ritmo x dias) quando a API já calcula com projectedSpend (shared/budgets). Devolver projectedCents em /insights/spending e apagar a conta daqui e de types.ts.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-278** · bug · média (linhas 241-269): Dias anteriores à conexão do banco contam como gasto zero e derrubam a média por dia da semana. Contar só a partir do primeiro lançamento; melhor na API.
  - Situação: corrigido: meses sem nenhum movimento ficam fora da média
- **WEB-279** · duplicação · média (linhas 106-124, 333-373): Schemas, accountLabel e nomes de categoria repetidos de live-ledger.ts. Importar de lá até a API mandar os nomes.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-280** · bug · baixa (linhas 201, 213): Se o mês atual vem sem valor, o último mês com dado vira 'o atual'. Achar a linha por month, não pela posição.
  - Situação: corrigido (textos e links do Início e dos lançamentos)

### `src/features/gastos/types.ts`

- **WEB-281** · camada · média (linhas 86-119): forecastFrom é conta de negócio num arquivo de tipos. Passar para a API (previsão do mês) e declarar o tipo à mão.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-282** · nome · baixa (linhas 11): `Transaction` tem o mesmo nome do tipo em lancamentos.ts, com outra forma. Renomear para LedgerItem.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/inicio/components/cash-flow-chart.tsx`

- **WEB-283** · tamanho · média (linhas 97-299): Função de ~200 linhas com escala, desenho, dica e rótulos juntos. Extrair eixo/linhas e o painel de dica.
  - Situação: corrigido: dividido em arquivos menores
- **WEB-284** · bug · baixa (linhas 279): 'Sobrou' com valor negativo. Usar 'Faltou' quando saídas > entradas.
  - Situação: corrigido (textos e links do Início e dos lançamentos)
- **WEB-285** · duplicação · baixa (linhas 251, 254): Repete a formatação de formatWhole.
  - Situação: corrigido (textos e links do Início e dos lançamentos)

### `src/features/inicio/components/new-user-home.tsx`

- **WEB-286** · bug · média (linhas 69-73, 90-102): '1 de 4 concluído' e 'Escolher seu plano: Feito' fixos: quem já respondeu o perfil vê a etapa pendente. Usar o progresso do onboarding da API.
  - Situação: justificado: muda regra ou exige recurso novo; registrado em pendencias.md
- **WEB-287** · camada · baixa (linhas 9): MataCard vem da feature gastos. Mover para components/ui.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/inicio/components/pending-card.tsx`

- **WEB-288** · bug · baixa (linhas 79): '1 pendências'. Tratar o singular.
  - Situação: corrigido (textos e links do Início e dos lançamentos)

### `src/features/inicio/live.ts`

- **WEB-289** · camada · alta (linhas 235-655, 661-676): 12 chamadas e ~420 linhas de montagem (acumulado do mês e do ano, variação, 'Precisa de você', soma das metas, categorias com teto, lançamentos com nome). GET /v1/dashboard já monta 8 blocos independentes: acrescentar cashFlowMonth, cashFlowYear, monthSummary, pending, allocation, goals.savedCents, categoryBudgets e recentTransactions, e ler só ele.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-290** · erro · alta (linhas 703-706): Uma rota que falhe (ex.: /investments/allocation fora do ar) derruba o Início inteiro, embora o painel da API isole cada bloco. Tratar o erro por bloco, só o dashboard como essencial; com o endpoint único, usar o `reason` de cada bloco.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-291** · bug · média (linhas 306-350): Compara o mês atual parcial com o anterior inteiro: no dia 5 mostra '−85% vs novembro'. Comparar até o mesmo dia; na API, previousSameDay {incomeCents, spentCents, balanceCents}.
  - Situação: justificado: muda regra ou exige recurso novo; registrado em pendencias.md
- **WEB-292** · bug · média (linhas 273-304): Meses fora do histórico viram zero no gráfico do ano (no Básico só vêm 3 meses): o acumulado do ano sai errado sem aviso. Começar no primeiro mês com dado e dizer desde quando; ausente é null.
  - Situação: corrigido: o gráfico começa no primeiro mês com movimento e diz desde quando
- **WEB-293** · bug · média (linhas 521, 648): `?? 0` mostra '0 ativos' e 0 notificações quando o bloco veio unavailable. Mostrar '—' (regra: ausente é null).
  - Situação: corrigido (textos e links do Início e dos lançamentos)
- **WEB-294** · bug · baixa (linhas 382): 'Revisar' leva a /alertas, não à compra. Usar /gastos/lancamentos/{transaction.id}.
  - Situação: corrigido (textos e links do Início e dos lançamentos)
- **WEB-295** · bug · baixa (linhas 407-420): Assinatura que subiu fica em 'Precisa de você' para sempre. Limitar por changedOn (ex.: 30 dias) na API.
  - Situação: justificado: muda regra ou exige recurso novo; registrado em pendencias.md
- **WEB-296** · bug · baixa (linhas 500, 521): 'em 1 assinaturas' e '1 ativos'. Tratar o singular.
  - Situação: corrigido (textos e links do Início e dos lançamentos)

### `src/features/investimentos/components/charts.tsx`

- **WEB-383** · bug · baixa (linhas 123): CDI null no meio da série vira 0: a linha tracejada despenca até o zero naquele mês e volta. Quebrar a linha nos nulos.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-384** · tamanho · baixa (linhas 113-251): PerformanceChart com ~140 linhas; separar o cálculo do layout (puro) do desenho.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/investimentos/components/holdings-browser.tsx`

- **WEB-385** · bug · média (linhas 304-310,365-369): Filtro de origem sem resultado e busca vazia → 'Nenhuma posição com “”' e o botão de limpar só zera a busca (já vazia): não faz nada. Limpar origem e busca, e texto próprio para o filtro.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-386** · front · média (linhas 202-224): Busca, filtro por origem, ordenação e achatamento feitos no front. A API já ordena (sortBy/order/groupBy); faltam `source` e `q` em GET /investments/positions. Com carteiras pequenas é aceitável; ao menos usar a ordem da API.
  - Situação: justificado: filtro, busca e prévia de digitação ficam no front (resposta imediata sobre a lista já carregada); a API recalcula tudo ao salvar
- **WEB-387** · bug · baixa (linhas 229-240): Com filtro ligado, a faixa da classe mostra a quantidade filtrada e o total/percentual da classe inteira. Somar só o que aparece ou esconder o total filtrado.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-388** · tamanho · média (linhas 183-385): HoldingsCard com ~200 linhas: extrair a barra de filtros e a lista.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/investimentos/components/new-investment-screen.tsx`

- **WEB-389** · bug · média (linhas 144-145,160-161): Se a busca do ativo falhar (rede, 429; retry: false), `asset.data` fica undefined: a dica diz 'Não encontramos esse ativo na B3' e salvar responde 'Aguarde: estamos conferindo o ativo' para sempre. Tratar asset.isError com mensagem e tentar de novo, e asset.isPending como carregando.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-390** · tamanho · média (linhas 69-419): ~350 linhas com 13 estados, validação, corpo do POST, prévia e visual para 3 formulários (B3, EUA, renda fixa). Separar um hook por formulário e os campos cotados num componente (FixedIncomeFields já mostra o caminho).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-391** · erro · média (linhas 91-92): Cotação e catálogo buscados a cada tecla do ticker: atrasar ~300 ms.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-392** · bug · baixa (linhas 85,120): Em Cripto, digitar PETR4 salva uma ação (usa o assetType do catálogo sem conferir o tipo escolhido); passar `type=crypto` na busca da API, que já aceita.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-393** · front · baixa (linhas 169-178): Custo e valor da prévia calculados aqui; a API tem POST /investments/positions/preview (com alocação antes/depois) sem uso no site.
  - Situação: justificado: filtro, busca e prévia de digitação ficam no front (resposta imediata sobre a lista já carregada); a API recalcula tudo ao salvar
- **WEB-394** · duplicação · baixa (linhas 190-196,406-415): Botão Salvar repetido na barra do celular.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-395** · tipos · baixa (linhas 116,297,440): `priceCents!` e `as UsMic`/`as FixedIncome`: montar o corpo depois da validação, com os valores já estreitados.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/investimentos/components/overview-cards.tsx`

- **WEB-396** · bug · média (linhas 148,192,218): A variação do mês é sempre verde (text-folha): perda de '−R$ 500,00 em novembro' e '—' aparecem como ganho. Levar o sinal no dado (API: monthChangeCents) e usar urucum/caption.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-397** · duplicação · média (linhas 136-251,347-456): PortfolioCard e AssetsCard têm uma árvore por tamanho de tela e as três são montadas ao mesmo tempo. Extrair cabeçalho, período e lista de bens, e variar só as classes.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-398** · front · baixa (linhas 279-280): Conta as posições somando grupos + 'outras'. API: contagem no resumo.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/investimentos/components/position-cards.tsx`

- **WEB-399** · bug · baixa (linhas 228): Mostra 'Outras 0 posições · R$ 0,00' em toda carteira com até 8 posições, e 'Outras 1 posições'. Esconder com 0 e usar o singular.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-400** · nome · baixa (linhas 39-40): Dois comentários de documentação seguidos sobre coisas diferentes: o de ClassBanner está sobre classBannerClass.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/investimentos/components/position-parts.tsx`

- **WEB-401** · camada · baixa (linhas 19): RiskBadge é usado por outra feature (ativo): mover o selo para components/ui.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/investimentos/components/positions-table.tsx`

- **WEB-402** · bug · média (linhas 114-123): A faixa da classe mostra a quantidade das posições visíveis (das 8 maiores) com o total e o percentual da classe inteira. Entrada: classe com 10 posições, 3 entre as maiores → '3 posições · R$ total das 10'. Usar a contagem da classe (API: groups[].positionsCount).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-403** · bug · baixa (linhas 214): Mesma linha 'Outras 0 posições' dos cards: esconder com 0.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/investimentos/components/world-card.tsx`

- **WEB-404** · bug · média (linhas 90,162): globeData() roda a cada render e devolve `places` e `orbit` novos (o projeto não usa React Compiler). Cada toque num país refaz os ~12 mil pontos, desmonta e remonta todo o canvas (efeito depende de `orbit`) e repete o giro até o último país escolhido, mesmo ao desmarcar. useMemo em countryExposure.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-405** · bug · média (linhas 94-97): Se nada tem valor (invested = 0), o Brasil fica com 0% e o texto diz '100% do que você investiu não depende só da economia brasileira'. API: mandar `abroadPct` (null sem valor) em /investments/exposure.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-406** · tamanho · baixa (linhas 88-226): WorldCard ~140 linhas: extrair a lista de países.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/investimentos/duplicates.test.ts`

- **WEB-407** · contrato · baixa (linhas 38): source 'open_finance' não existe na API (é 'malvo').
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/investimentos/duplicates.ts`

- **WEB-408** · camada · baixa (linhas 6): Importa de features/ativo, que importa de investimentos: ciclo entre features. Schema da posição num módulo neutro.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/investimentos/globe/interactive-globe.tsx`

- **WEB-409** · tamanho · média (linhas 194-645): Um useEffect de ~450 linhas com projeção, desenho, rótulos, animação e eventos. Extrair funções puras (projeção, layout dos rótulos) e uma classe/closure de desenho em arquivo próprio.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-410** · erro · baixa (linhas 159): import('./dots') sem catch: se o pedaço não carregar, o globo fica invisível para sempre (promise rejeitada solta). Tratar o erro.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-411** · bug · baixa (linhas 170-191): O efeito de foco depende de `places`: lista nova com o mesmo focusId gira de novo. Depender só de focusId/focusKey (ler places da ref).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/investimentos/live.test.ts`

- **WEB-412** · bug · baixa: Falta caso só com bens (sem posições) e com posições sem valor, que hoje quebram a tela.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/investimentos/live.ts`

- **WEB-413** · bug · alta (linhas 429-430): semInvestimentos = nenhuma posição. Quem tem só imóvel/veículo ou alertas de preço cai na tela de conta nova ('Nenhuma posição ainda', 'nenhum bem cadastrado') e não vê os próprios bens nem chega a eles. Considerar também belongings e alertas vazios.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-414** · front · alta (linhas 307-396): Cálculos no front sobre todas as posições: 8 maiores + 'outras' (quantidade, total, %), exposição por país (agrupa, soma, %, 5 maiores, ordena), data mais recente. Endpoint já existe mas não é usado: GET /investments/exposure (só brazil/abroad/unknown). Falta na API: exposição por país {country,label,valueCents,pct,positionsCount,topPositions[]}; em /positions `limit` + `others{count,valueCents,pct}`; em /summary `latestValuedOn` e `positionsCount`.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-415** · front · média (linhas 325-327,370,403-411): Variação % do mês, bens = total − investido e aporte médio por mês calculados aqui, e /v1/dashboard inteiro buscado só por investmentsMonthChangeCents. Falta em /investments/summary: `monthChangeCents`, `monthChangePct`, `contributionsMonthlyAverageCents` (belongings.netCents já vem e não é usado).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-416** · front · média (linhas 109-141): Reduz a série diária ao último ponto de cada mês e monta rótulos. API: `interval=month` em /investments/evolution devolvendo só os pontos mensais.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-417** · erro · média (linhas 466-467): Oito consultas e qualquer erro derruba a tela inteira (ex.: alertas de preço fora → sem carteira). Só summary/positions deveriam ser obrigatórias; bens, alertas, perfil e dashboard falham no próprio card.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-418** · duplicação · média (linhas 244-278): toPosition repete toHolding (posicoes.ts 67-87) e toAssetView (ativo/live.ts): um formatador de posição.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-419** · camada · média (linhas 6-16): Importa alertas, alocacao e mercado.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-420** · tamanho · média (linhas 292-432): toInvestimentosView com 140 linhas; encolhe com os campos da API.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-421** · tipos · baixa (linhas 468-478): `as [...]` sobre results.map: desestruturar a tupla de useQueries.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-422** · bug · baixa (linhas 355): debtCents null (não informado) aparece como 'Quitado'.
  - Situação: justificado: a API não distingue bem quitado de dívida não informada; a tela mantém o texto do design (ver pendencias.md)

### `src/features/investimentos/posicoes.ts`

- **WEB-423** · front · média (linhas 90-122): Soma o total da carteira, conta e soma por origem e acha a data mais recente. API: `totals{count,valueCents,latestValuedOn,bySource[{source,label,count,valueCents}]}` em GET /investments/positions.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-424** · duplicação · média (linhas 67-87): toHolding repete toPosition de live.ts (inclusive origem escrita em `origem` e `tipoOrigem` com o mesmo valor).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-425** · bug · baixa (linhas 79): Posição sem valor entra como 0 na ordenação e no total sem aviso (a tela Alocação avisa). Mostrar 'N sem valor' (API: unvaluedPositions).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/layout/components/editable-grid.tsx`

- **WEB-297** · tamanho · baixa (linhas 1-560): 560 linhas; EditableBlock (~140) e WidthHandle são independentes da grade. Mover os dois para arquivos próprios.
  - Situação: corrigido: dividido em arquivos menores

### `src/features/layout/model.ts`

- **WEB-298** · morto · baixa (linhas 214-227): shiftBlock só é usada em model.test.ts (grep). Remover a função e os casos dela.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `src/features/layout/use-screen-layout.ts`

- **WEB-299** · bug · média (linhas 116-141): Concluir uma segunda edição antes de o PUT da primeira responder perde a segunda: o efeito não envia (sending) e o onSuccess da primeira grava a cópia local antiga, sem pending. No onSuccess, só gravar se a cópia local ainda for a enviada; ao terminar, enviar a pendente mais nova.
  - Situação: corrigido, com teste

### `src/features/mercado/live.ts`

- **WEB-426** · contrato · baixa (linhas 49-88): Chaves próprias ('mercado', ...) fora de apiQuery: não entram em invalidateApi nem no cache por endereço. Usar apiQuery com o endereço.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-427** · tipos · baixa (linhas 60,80): `symbol!` com enabled: usar skipToken/skip e tirar a asserção.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/metas/components/goal-form.tsx`

- **WEB-300** · bug · média (linhas 47-49): '0,00' no valor já guardado (o próprio placeholder) dá erro, porque parseMoneyInput devolve null para zero. Aceitar zero neste campo.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-301** · bug · baixa (linhas 39): Meta com prazo vencido não pode nem ser renomeada, porque a data passada é recusada. Validar a data só se ela mudou.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/metas/components/goal-parts.tsx`

- **WEB-302** · camada · baixa (linhas 9-10): Importa componentes de conversas e de gastos. Mover os compartilhados para components/ui.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/metas/live.ts`

- **WEB-303** · camada · alta (linhas 114-184): Status, soma guardada e planejada, meta mais próxima, dica e nome das posições calculados com 3 respostas. GET /v1/goals deve devolver summary {savedCents, plannedMonthlyCents, openCount, achievedCount, nearestGoalId, monthBalanceCents}, status (open/achieved/overdue) e positions [{id, label, valueCents}].
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-304** · bug · média (linhas 378-379, 404): Criar, corrigir ou excluir meta invalida só /v1/goals; o Início lê metas de /v1/dashboard e fica velho por até 5 min. Incluir '/v1/dashboard' nos dois.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-305** · bug · baixa (linhas 139): 99,6% arredonda para 100% sem a meta estar atingida. Arredondar para baixo enquanto achieved não for true.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-306** · bug · baixa (linhas 167): Meta vencida vira 'a mais próxima'. Ignorar as de monthsLeft <= 0.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/notificacoes/components/device-notifications-alert.tsx`

- **WEB-307** · bug · baixa (linhas 46-56): Botões sem ação. Ligar ao pedido de permissão do navegador ou a Configurações; a tela segue como protótipo.
  - Situação: justificado: muda regra ou exige recurso novo; registrado em pendencias.md

### `src/features/notificacoes/components/notifications-feed.tsx`

- **WEB-308** · front · média (linhas 41-43): Filtro por grupo sobre a lista fixa. Com a API, GET /v1/notifications é paginada e só filtra por unread: acrescentar filtro por type/categoria.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-309** · bug · média (linhas 64): 'Seus 3 alertas' fixo. Usar a contagem real (dashboard.priceAlerts.activeCount) ou tirar o número.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/notificacoes/data.ts`

- **WEB-310** · bug · alta (linhas 17-101): Com login, a tela mostra avisos inventados com links para ids que não existem, e 'Marcar todas como lidas' não faz nada. A API já tem GET /v1/notifications, GET /unread-count, POST /read-all e POST /:id/read: criar notificacoes/live.ts e usar o exemplo só no protótipo. Já é pendência conhecida (docs/contexto/07:14).
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/novo/empty-screens.tsx`

- **WEB-428** · contrato · baixa (linhas 139-195): Diz 'nenhum bem cadastrado' e 'Perfil: Ainda não respondido' sem conferir: falso para quem tem bens ou já respondeu o perfil e não tem posições (ver investimentos/live.ts 430).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/onboarding/components/bank-picker.tsx`

- **WEB-153** · camada · baixa (linhas 16-20): `useBanksOverLimit` compara a escolha com o limite do plano no front. Quando houver conexão real, a API deve devolver `usage.bankConnections {used, limit, remaining}` em `GET /v1/me/plan`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-154** · front · baixa (linhas 129-187): Com login real a conexão é só simulada (store da sessão) e termina em "conectado" sem conectar nada (a API ainda não tem rota de conexões; já está em docs/contexto). Não apagar: com `live`, avisar "em breve" e oferecer pular (a etapa `bank_connection` da API só aceita `skipped`).
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/onboarding/components/connecting-steps.tsx`

- **WEB-155** · duplicação · baixa (linhas 16-47,80-82): Spinner próprio apesar de `components/ui/spinner`, e `eslint-disable` das dependências do efeito. Usar o Spinner comum e declarar as dependências.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/onboarding/components/cpf-step.tsx`

- **WEB-156** · bug · média (linhas 34-49): Se `GET /v1/me` falha, a tela mostra o formulário como se faltasse o CPF e não pede o celular. Quem já tem CPF recebe conflito com "Tente de novo em instantes", sem saída. Mostrar estado de erro com "Tentar de novo" quando `me.isError && !me.data`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/onboarding/components/notices-screen.tsx`

- **WEB-157** · bug · alta (linhas 22-23,50-62): As escolhas de aviso (celular e e-mail) não são lidas nem salvas: `finish` só navega para `/`. A pessoa desliga um canal e nada muda. Gravar em `PATCH /v1/me/notification-settings` (`pushEnabled`, `emailEnabled`), começar pelo `GET` e concluir a etapa em `PATCH /v1/onboarding/steps/:step`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/onboarding/components/permission-alert.tsx`

- **WEB-158** · front · baixa (linhas 45-55): Botões do aviso de permissão sem ação e "iPad" fixo no tablet. Ligar ao pedido de permissão do navegador quando existir push na web; até lá, só o texto.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/onboarding/components/plan-step.tsx`

- **WEB-159** · contrato · média (linhas 12-22,139,229-253): Preços, período e recursos vêm do catálogo fixo (`perfil/planos.ts`), não de `GET /v1/plans`: se a API mudar o preço, a tela de contratação mostra o errado. Ler da API (pricing.monthly/annual, limits).
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-160** · front · baixa (linhas 55-81,140): `PlanCard` com 11 props, 4 delas booleanas (selected, locked, featured, busy), e recursos casados por posição (`values[index]`). Um `status` só e os recursos dentro do próprio plano.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-161** · morto · baixa (linhas 179,193,202,216): `choosing` é derivável de `activate.isPending` + `variables`; "10% de desconto" fixo no texto apesar de `ANNUAL_DISCOUNT_PERCENT` (vem de `pricing.annual.discountPercent`).
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/onboarding/components/profile-result.tsx`

- **WEB-162** · tamanho · média (linhas 1-658): 658 linhas com tela, seletor, comparação, termo, alocação e hooks. Separar `ProfilePicker`, `ProfileComparison`, `ChangeTerm`, `TargetAllocation` e um `result-data.ts` com `useResultData`, `useStoredAnswers` e `saveErrorText` (também usados por perfil/redo-result).
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-163** · camada · média (linhas 176,200,306-307,422,558): Calcula no front a parcela de risco de cada perfil (`riskShare`), a diferença por classe entre dois perfis e o "mais/menos risco". A API deve devolver `riskPct` em cada perfil do questionário e, no `POST /v1/investor-profile/preview`, a comparação por perfil (`profiles[].deltaPct` por classe e `riskDirection`).
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/onboarding/data.ts`

- **WEB-164** · duplicação · baixa (linhas 42-57): `profileEffects` traz "Moderado" fixo, trocado por `.replace` em profile-result:539 e redo-result:209-212. Virar função `profileEffects(perfil)`; "4 classes" e "2 p.p." também saem do dado.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/onboarding/hooks.ts`

- **WEB-165** · bug · média (linhas 11-14): Com login real, enquanto o plano carrega, falha ou não existe, devolve "Plus / 4 bancos" do protótipo. Com `live`, devolver `null` até ter o plano e a tela mostrar "—".
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/onboarding/questionnaire.ts`

- **WEB-166** · camada · média (linhas 98-143): `toProfileOptions`, `classesOf`, `riskShare` e `answersSummary` juntam perfil com cor e texto, somam as classes de risco e montam o resumo das respostas; `?? 0` (125) inventa alvo 0 e `?? id` (136) mostra o id cru. A API deve devolver `riskPct`, a alocação na ordem de exibição e `answersSummary[]` no preview e em `GET /v1/investor-profile`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-167** · front · baixa (linhas 1-192): Questionário, perguntas e resultado são usados por onboarding e perfil (importações cruzadas entre as duas). Mover para uma feature própria, `features/perfil-investidor`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/perfil/api.ts`

- **WEB-168** · contrato · média (linhas 15-41): `MyPlanSchema` ignora `plan.pricing`, os `limits` completos e `subscription.pendingBillingPeriod`, que a API já manda; por isso a cobrança e o uso caem no protótipo. Completar o schema.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-169** · contrato · baixa (linhas 125-141): `saveDisplayName` devolve `unknown`, e nome e celular vão em dois PATCH. Um `useUpdateMe({displayName, phone})` com `MeSchema` e `setQueryData`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-170** · camada · média (linhas 15-41): Falta na API `usage.bankConnections {used, limit}` (hoje `usage` só tem aiQuestions e simulationRuns); por isso o front conta bancos em usuario/live.tsx. Adicionar em `GET /v1/me/plan`, contando conexões não revogadas.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/perfil/components/billing.tsx`

- **WEB-171** · bug · alta (linhas 146-181): Com login real, "Cobrança" mostra preço e economia do Plus fixo, mas o período exibido e o `PUT /v1/me/plan/billing-period` são da conta real: quem é Básico ou Pro confirma a troca vendo valor errado. Usar `plan.pricing` de `GET /v1/me/plan`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-172** · bug · média (linhas 120-125,137): `viewing` começa em `monthly` do protótipo, não no período contratado (o comentário diz o contrário), e a store global não zera ao sair da conta. Estado local da tela com o contratado como valor inicial.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-173** · camada · média (linhas 67-68,93-100): Calcula preço por mês do anual e a economia no front. A API já devolve `pricing.annual.perMonthCents`, `savingsCents`, `totalCents` e `discountPercent`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/perfil/components/disconnect-dialog.tsx`

- **WEB-174** · front · média (linhas 33,57): "Desconectar" só fecha a janela e os bancos são fixos, também em conta real (a pessoa acha que desconectou). A API não tem rota de conexões: com `live`, não abrir o diálogo e registrar em docs/contexto/08; o componente fica.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/perfil/components/edit-profile.tsx`

- **WEB-175** · front · baixa (linhas 21,33-36,49): Cor das iniciais e "Escolher foto" não salvam nada nem entram no "Salvar alterações". Com `live`, esconder até haver envio de foto (a API já guarda `avatarUrl`).
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/perfil/components/password-form.tsx`

- **WEB-176** · duplicação · média (linhas 18-99): Mesma lógica de acesso/password-forms.tsx `NewPasswordForm` (96-175). Usar o hook comum.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-177** · erro · média (linhas 41-45): Não trata `same_password` e refaz as mensagens fora de `passwordAuthMessage`. Usar o mapa de auth.ts com o novo código `senha-igual`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/perfil/components/plan-parts.tsx`

- **WEB-178** · bug · alta (linhas 14,23,28,79-113): Plano atual fixo no Plus, uso fixo (2 de 4 bancos, 12 de 40 perguntas, "setembro") e "renova em 10/10/2026" para qualquer conta real, na tela em que a pessoa decide o que paga. Ler `GET /v1/me/plan` (plan, usage.month/aiQuestions, subscription.currentPeriodEnd) e `GET /v1/plans`; sem dado, "—".
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-179** · front · média (linhas 63-72): "Mudar para o Pro" e "Escolher este" não têm `onClick`. `POST /v1/me/plan` (`useActivatePlan`) só funciona no ambiente de teste (em produção 403: a compra é pela loja): ligar a ele com confirmação e mostrar a mensagem da API no 403; o plano atual vira texto, não botão.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-180** · camada · baixa (linhas 112): Porcentagem de uso das perguntas calculada no front. A API pode devolver `usage.aiQuestions.usedPct`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/perfil/components/profile-data-form.tsx`

- **WEB-181** · bug · média (linhas 50,84-90): A `key` do formulário muda quando chegam os dados novos depois de salvar: ele remonta e o aviso "Dados salvos" cai no componente desmontado, então nunca aparece com login real. Guardar o aviso no componente pai.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-182** · bug · média (linhas 38-46): Se `GET /v1/me` falha, mostra o formulário vazio (parece conta sem dados). Mostrar estado de erro com "Tentar de novo".
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-183** · contrato · média (linhas 86-87): Dois PATCH em sequência: se o segundo falha, o nome ficou salvo e a tela diz que não salvou. Um `PATCH /v1/me` só com nome e celular.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-184** · front · baixa (linhas 76-78,109): Sem `maxLength=80` no nome (a API recusa com 422) e celular incompleto trava o Salvar sem dizer por quê. Pôr o limite e a mensagem no campo.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/perfil/components/redo-question.tsx`

- **WEB-185** · bug · baixa (linhas 33-37): "Você ainda não tem perfil salvo" aparece também enquanto carrega ou quando a leitura falha. Só mostrar com `data.profile === null`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/perfil/components/redo-result.tsx`

- **WEB-186** · bug · baixa (linhas 214-218): As respostas de "refazer" não são limpas ao salvar: o próximo refazer abre todo respondido, contra a regra da própria store ("começam vazias"). Criar `reset(scope)` em stores/profile-answers e chamar no sucesso.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-187** · duplicação · baixa (linhas 209-212): Troca "Moderado" por `.replace` como em profile-result:539. Usar `profileEffects(perfil)`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/perfil/components/sections.tsx`

- **WEB-188** · bug · alta (linhas 33-49): "Perfil de investidor" mostra sempre "Moderado · Respondido em 23 set 2026", também em conta real que respondeu outra coisa ou nada. Usar `GET /v1/investor-profile` (já lido por `useCurrentProfile` em alocacao/live.ts); sem perfil, convite para responder.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-190** · front · média (linhas 395-402): "Sair de todos os aparelhos" e "Baixar meus dados (LGPD)" são links `#` sem ação. O primeiro funciona hoje com `supabase.auth.signOut({scope: "global"})`; o segundo depende da API: esconder em `live` e registrar.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-191** · front · média (linhas 172-225): Bancos e datas de consentimento fixos em conta real. A API deve expor `GET /v1/connections` (banco, status, consentExpiresAt, lastSyncedAt; o service já existe em modules/connections); até lá, vazio em `live`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-192** · bug · baixa (linhas 220): "2 conexão" sem plural. Usar o helper de plural.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-193** · tamanho · média (linhas 1-412): 412 linhas com seis seções sem relação entre si. Um arquivo por seção (dados, perfil de investidor, bancos, avisos, aparência, segurança).
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/perfil/components/settings-screen.tsx`

- **WEB-194** · contrato · média (linhas 62-65,136-145): Salva os avisos só no navegador e diz "já valem em todo o app", mas a API já decide o que envia por `GET/PATCH /v1/me/notification-settings`: desligar um aviso aqui não desliga nada. Ligar os campos que existem na API; aparência continua local.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-195** · front · baixa (linhas 16): Compara rascunho e salvo com `JSON.stringify` (depende da ordem das chaves). Comparar campo a campo.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/perfil/data.ts`

- **WEB-196** · front · média (linhas 3-78): Conta, bancos, aparelhos e perfil de exemplo alimentam telas reais (sections, disconnect-dialog, code-form). Manter só para o protótipo: em `live`, nunca ler daqui. `account.email` repete usuario/data.ts.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/perfil/planos.ts`

- **WEB-197** · contrato · alta (linhas 14-115,138-259): Catálogo de preços, limites e textos escrito à mão em três listas paralelas (`recursos`, `planFeatureRows`, `planComparison`), repetindo `shared/plans/catalog.ts` da API. Qualquer mudança de preço na API deixa a tela de cobrança errada. Consumir `GET /v1/plans` e montar os textos a partir de `limits`; no front ficam só textos de venda.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-198** · camada · média (linhas 95-103): `annualFromMonthly`, `annualPerMonth` e `annualSavings` são regra de preço no front; a API já devolve os três em `pricing.annual`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-199** · morto · baixa (linhas 96,240): `annualFromMonthly` só é usada no teste e `planUsage.renova` não tem uso. Remover com o teste correspondente.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/prefetch/use-prefetch-screens.ts`

- **WEB-311** · front · média (linhas 23-36, 57-61): A cada entrada pré-carrega os endereços de todas as abas (dezenas de chamadas, 3 por vez), e no Básico parte delas dá 403. Diminui sozinho com um endpoint por tela; até lá, pré-carregar ao passar/focar no item do menu ou só as abas principais.
  - Situação: resolvido: uma chamada por aba (9 no total), nenhuma recusada no Básico

### `src/features/projecao/components/planned-list-screen.tsx`

- **WEB-312** · front · média (linhas 56): Soma o total por mês no componente, contando também gastos que já terminaram ou ainda não começaram. GET /v1/planned-expenses deve devolver monthlyTotalCents só dos vigentes.
  - Situação: corrigido na migração de gastos futuros

### `src/features/projecao/components/suggestion-prompt.tsx`

- **WEB-313** · tipos · baixa (linhas 25): JSON.parse(...) as string[] sem validar o que está guardado no navegador. Validar com z.array(z.string()).safeParse e cair em lista vazia.
  - Situação: corrigido na migração de gastos futuros

### `src/features/relatorio/components/charts.tsx`

- **WEB-429** · tamanho · baixa (linhas 90-220,223-346): BalanceChart e FlowChart com ~125 linhas cada; separar a leitura (inspect) e os eventos do desenho.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-430** · nome · baixa (linhas 247): O asterisco de 'em andamento' viaja dentro do rótulo e é tirado com replace aqui e em live.ts (468, 605, 614, 618): campo `partial: boolean` no grupo.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/relatorio/components/export-dialogs.tsx`

- **WEB-431** · bug · baixa (linhas 62): Aberto pelo Exportar da Linha do tempo (timeline-screen 319), vai para /relatorio?exportar e volta a 'Este mês', ignorando o período escolhido. Passar o período no endereço.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-432** · tamanho · média (linhas 52-194): LiveExportPanels junta pedido, acompanhamento e download em ~140 linhas: separar RequestPanel e StatusPanel.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-433** · duplicação · baixa (linhas 84-89): Tratamento do erro e pedido iguais aos de export-menu.tsx (99-111): um useMutation compartilhado.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-435** · morto · baixa (linhas 301-309): ExportLink não é usado.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/relatorio/components/export-menu.tsx`

- **WEB-436** · duplicação · baixa (linhas 91-112): Mesmo pedido/erro de export-dialogs.tsx: useMutation compartilhado.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-437** · tipos · baixa (linhas 97,100): `format.id as LiveExportFormat`: separar os menus real e protótipo tira o cast.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-438** · contrato · baixa: Exportar aparece igual no plano Básico (exports: false) e só falha depois do clique. Desabilitar/mostrar o aviso de plano a partir de /me/plan.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/relatorio/components/sections.tsx`

- **WEB-439** · bug · baixa (linhas 324-336): No vazio real, o botão 'Mudar período' não faz nada (sem onClick). Tirar ou focar o filtro.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-440** · bug · baixa (linhas 462): Texto do filtro vazio fixo do protótipo ('do Itaú… em setembro'); só o protótipo usa hoje.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/relatorio/components/timeline-screen.tsx`

- **WEB-441** · bug · média (linhas 275-300): O tipo é filtrado só sobre as páginas já carregadas. Entrada: 'Fora do padrão' ou 'Entradas' sem nenhum nos 100 mais recentes → 'Nenhum lançamento' e o botão 'Mostrar mais' some junto, mesmo havendo mais páginas. Mandar direction para a API (já aceita), criar `anomaly=pending` e manter o rodapé quando hasNextPage.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-442** · contrato · média (linhas 234,244-246): Busca o relatório inteiro (9 a 20 consultas) para usar 4 totais, o período e o saldo por dia; se ele falhar (plano Básico), a linha do tempo falha junto.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-443** · front · média (linhas 223-267): Junta conta, categoria e anomalia em cada lançamento. API: em /v1/transactions, `accountLabel`, `categoryName`, `isUnusual`; e `countsAsCashFlow` para não repetir a regra de transferência.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-444** · tamanho · média (linhas 210-371): LiveTimeline com ~160 linhas e a árvore em dobro (celular/desktop): extrair hook e lista.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-445** · bug · baixa (linhas 238-245): Totais lidos por posição (view.totals[0], stats[1]): usar campos com nome.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/relatorio/data.ts`

- **WEB-446** · nome · baixa (linhas 1-415): Protótipo e placeholderReport (usado na tela real) no mesmo arquivo: mover o placeholder para live/view e deixar o exemplo em prototype.ts.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/relatorio/export-live.ts`

- **WEB-448** · contrato · baixa (linhas 28): PDF é sempre o mês atual, mesmo com outro período aberto; a API aceita `month`.
  - Situação: mantido: o PDF é o dos gastos do mês atual e o texto do formato já diz isso

### `src/features/relatorio/live.test.ts`

- **WEB-449** · bug · baixa: Sem caso de 403 em mês fora do plano nem de período com mais de 100 lançamentos.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/relatorio/live.ts`

- **WEB-450** · bug · alta (linhas 143,637-664): Plano Básico não abre o Relatório: a tela sempre pede /insights/spending/daily do mês passado, que no Básico responde 403 PLAN_LIMIT_REACHED (só o mês atual), e qualquer erro vira tela de erro genérica em todos os períodos, inclusive 'Este mês', e também na Linha do tempo. Tratar plan_limit_reached (sem comparação, com aviso de plano) e não derrubar o resto.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-451** · front · alta (linhas 282-634): Toda a regra do relatório está no front (função de ~350 linhas): saldo voltando do atual, previsão, semanas, 2 maiores entradas/1 saída, categorias com 'Outros', comparação até o mesmo dia, variação %, textos. Consome 8 endpoints + 1 por mês (12 meses = 20 chamadas). Falta na API: GET /v1/reports/overview?period=7d|month|3m|12m com period{from,to,comparison}, totals{income,spent,left,leftPct}, breakdown[{categoryId,name,spentCents,sharePct}], balance{points[{date,balanceCents}],startCents,todayCents,projection[]}, flow[{from,to,incomeCents,spentCents,partial}], topMovements[], comparison{totals[{current,previous,changePct}],categories[]}. O front só dá texto e cor.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-452** · bug · média (linhas 294-296,480-483): 'Movimentos que mais mexeram no saldo', o nome dos picos e (em 7 dias) as categorias saem só dos 100 lançamentos mais recentes. Entrada: 12 meses com 300 lançamentos → um salário ou compra grande de meses atrás nunca aparece. API: topMovements do período (ou sort=amount em /transactions).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-453** · front · média (linhas 159-160,315-321): Regra 'transferência própria e pagamento de fatura não contam' copiada da API (IGNORED_KINDS); se a API mudar, os números divergem. Estornos em 7 dias não descontam o gasto, e o resumo da API desconta.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-454** · front · baixa (linhas 528-549): changePct já vem por categoria e é ignorado; recalcula contra a média.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-455** · bug · baixa (linhas 332-340): Saldo do passado = saldo de hoje − (entradas − saídas): compra no crédito, pagamento de fatura e aplicação fazem 'Começou o mês' sair errado (limitação já anotada no doc 07). A tela deveria dizer 'estimado'; o certo é histórico de saldo na API.
  - Situação: justificado: falta histórico de saldo das contas; registrado em pendencias.md
- **WEB-456** · camada · média (linhas 6-17): Importa schemas e helpers de features/gastos.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-457** · tipos · baixa (linhas 665-676): `as unknown as [...]` esconde troca de ordem entre consultas; separar useQueries fixas das mensais.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/simulador/build.tsx`

- **WEB-458** · bug · alta (linhas 89,361): Usa parseMoney (só tira não-dígitos e divide por 100). Entrada: digitar '50000' ou 'R$ 50.000' em 'Já investido'/'Já guardado' → conta com R$ 500,00, sem aviso, e salva errado na conta (initialCents). Usar parseMoneyInput de lib/money-input.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-459** · front · alta (linhas 1-871): Toda a simulação roda no front com taxas e regras próprias, diferentes das da API (POST /v1/simulations/run e /defaults com assumptions, returnByHorizon e referenceRates, ignorados). Decidir uma fonte só. Para o front só desenhar, falta na API: projeção mês a mês, marcos, 'E se…' e cenários no result de run, e o run não pode gastar a cota a cada ajuste (Básico: 1 por mês); por exemplo endpoint de prévia sem cota ou cálculo compartilhado e testado com os mesmos casos.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-460** · bug · média (linhas 467-478,756-766): Ao salvar, manda só valor, prazo e aporte, sem `assumptions`: a API recalcula com o CDI dela. Entrada: plano em CDB 110% mostra um valor por mês e em Simulações salvas aparece outro (required.monthlyTodayCents). Mandar assumptions.annualReturnPct da opção escolhida.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-461** · bug · média (linhas 390-392,402-404): Limites fixos dos controles: custo até R$ 100 mil e prazo até 40 meses. Entrada: meta real de R$ 400 mil em 120 meses → o controle fica no fim da barra e, ao tocar, pula para R$ 100 mil/40 meses. Limites a partir dos números da pessoa.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-462** · bug · baixa (linhas 394,503-506,858-861): Textos do protótipo com login: 'para 2 pessoas', 'separados no dia 5, junto com o salário'. Tirar no modo real.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-463** · bug · baixa (linhas 699-704): 'Para onde vai a economia' não muda nada no resultado nem no que é salvo. Usar ou esconder.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-464** · bug · baixa (linhas 213,486,775): 'Transformar em meta' e 'Criar teto de R$ X' abrem formulários vazios: os números se perdem. Passar os valores.
  - Situação: corrigido para metas (o formulário abre preenchido); o teto novo funciona, mas abre sem o valor (pendencias.md)
- **WEB-465** · tamanho · média (linhas 83-317,356-608,626-871): Três funções de ~240 linhas com cálculo, texto e JSX: um arquivo por simulação, com a conta separada da apresentação.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-466** · camada · baixa (linhas 6): build.tsx importa tipos de data.tsx e data.tsx importa funções de build.tsx (ciclo): tipos em types.ts.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/simulador/components/save-simulation.tsx`

- **WEB-467** · erro · média (linhas 52,76-85): Qualquer erro vira 'Tente de novo em instantes'. No plano Básico (savedSimulations: false) a API recusa sempre com a mensagem do plano: tentar de novo nunca funciona. Mostrar ApiError.message e o caminho dos planos.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-468** · contrato · média (linhas 40,68): Com login, a aposentadoria fica só no navegador (some em outro aparelho e ao sair da conta) e a tela diz 'Simulação salva' igual às outras. Pedir idade atual e salvar na API (kind retirement) ou avisar que fica só neste aparelho.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/simulador/components/saved-list.tsx`

- **WEB-469** · erro · média (linhas 85-91): Exclusão na conta engole o erro (.catch(() => undefined)): DELETE com 403/500 → a simulação some da tela e volta na próxima visita, sem aviso. Tirar de `removed` e mostrar o erro.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-470** · bug · média (linhas 219-239): Tocar numa simulação salva só abre /simulador com os padrões: os números salvos (a API devolve input) não são usados, embora a tela diga que ela 'usa seus números do dia em que foi salva'. Abrir com ?simulacao=<id> e preencher.
  - Situação: pendência registrada (falta dado na API); o texto da tela não promete mais abrir com os números salvos
- **WEB-471** · bug · baixa (linhas 104-106,166): Filtro sem resultado, ou última excluída, mostra lista em branco sem mensagem; o contador do topo (SavedCount) não desconta as excluídas.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-472** · bug · baixa (linhas 60,113-115): A exclusão espera 10 s no navegador: fechar a aba antes disso cancela a exclusão. Excluir na hora e desfazer recriando, ou manter com keepalive no pagehide.
  - Situação: justificado: fechar a aba antes do prazo mantém a simulação, que é o lado seguro
- **WEB-473** · tamanho · média (linhas 69-195): SavedSimulationList com ~125 linhas de regra + visual: hook useSavedList com excluir/desfazer.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/simulador/components/sections.tsx`

- **WEB-474** · bug · baixa (linhas 251,321): key por texto que pode repetir: com 25% e 50% da meta já guardados, os dois marcos têm o mesmo mês (ou '—') → chaves repetidas. Usar o índice/título.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-475** · bug · baixa (linhas 208): '/mês' é fixo ao lado do valor: com '—' aparece '— /mês'.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/simulador/data.tsx`

- **WEB-476** · morto · baixa (linhas 150-155): `simulations` não é importado por ninguém e roda as três simulações do protótipo ao carregar o módulo. Remover (e o import de build, que fecha o ciclo).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/simulador/inputs.ts`

- **WEB-477** · contrato · média (linhas 23-27,46-51): Rentabilidade por perfil (3/4/5%) e rendimento mensal (0,9%/0,82%) fixos no código e usados com login; envelhecem com o CDI. A API já manda referenceRates e returnByHorizon em /simulations/defaults. Falta na API: rentabilidade real por perfil e rendimento líquido por opção.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-478** · nome · baixa (linhas 1-142): Constantes do protótipo e tipos do modo real no mesmo arquivo.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/simulador/lib/cut.ts`

- **WEB-479** · contrato · baixa (linhas 20): Valor padrão do parâmetro vem do protótipo (RESERVE): quem esquecer o argumento usa a reserva de exemplo. Tornar obrigatório (idem goal.ts 23 e retirement.ts 48).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/simulador/lib/format.ts`

- **WEB-480** · bug · alta (linhas 37-38): parseMoney lê '50000' como 500,00 (ver build.tsx 89,361). Apagar e usar parseMoneyInput.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-481** · duplicação · média (linhas 3-54): reais, meses e formatadores repetem lib/format e lib/live-format (MONTHS, formatWhole).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/simulador/lib/goal.ts`

- **WEB-482** · bug · baixa (linhas 52-63): 'E se…' diz 'usando parte da reserva' a quem não tem reserva e 'economia do corte de app' qualquer que seja o gasto (com login é a primeira categoria, ex.: 80% de Alimentação). Textos conforme o contexto; sem reserva, tirar a linha.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-483** · contrato · baixa (linhas 23): reserveMonthly com padrão do protótipo: tornar obrigatório.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/simulador/lib/retirement.ts`

- **WEB-484** · bug · baixa (linhas 77-79): Com renda desejada de R$ 2.000 (mínimo do controle) oferece 'Pedir R$ 0 por mês'. Esconder quando income − 2000 <= 0.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-485** · morto · baixa (linhas 104-107): `profiles` não é lido por ninguém.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-486** · contrato · baixa (linhas 48): household com padrão do protótipo: tornar obrigatório.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/simulador/live.ts`

- **WEB-487** · front · média (linhas 113-198): Junta 6 endpoints e calcula: último mês fechado, sobra média de 3 meses, soma dos imóveis, reserva, 'outros cortes' e soma. Falta em GET /simulations/defaults: `household{lastClosedMonth,incomeCents,averageSurplusCents,investedCents,realEstateCents,profile{type,label}}` e `reserveGoal`.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-488** · contrato · média (linhas 128): Reserva de emergência achada pelo nome (/reserva/i): 'Reserva do hotel' vira reserva; 'Emergência' não. Falta tipo na meta (goals `kind: emergency_reserve`).
  - Situação: pendência registrada (falta dado na API); o texto da tela não promete mais abrir com os números salvos
- **WEB-489** · bug · média (linhas 155): Sobra média negativa vira 0 (Math.max): quem gasta mais do que ganha vê sobra zero. Guardar o valor real e dizer que o mês fecha no vermelho.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-490** · contrato · baixa (linhas 153-161): Dados ausentes viram 0 (sem conta: renda 0 → 'equivale a 0% das suas entradas'). Manter null e mostrar '—'.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-491** · tipos · média (linhas 249-284): Resultado salvo lido com path()/unknown e textos montados aqui. A API já devolve `summary` em cada item: declarar o schema por kind e usar os campos.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/simulador/projection.ts`

- **WEB-492** · morto · baixa (linhas 3-37): monthlyRate, futureValue e project não são usados (só o tipo ProjectionSeries é importado) e repetem lib/finance.ts, com monthlyRate em outra unidade. Deixar só o tipo.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/simulador/saved.ts`

- **WEB-493** · duplicação · baixa (linhas 62-67): `kinds` repete KINDS de live.ts (243-247).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)
- **WEB-494** · contrato · baixa (linhas 5): Comentário promete abrir com os números salvos; não abre (ver saved-list.tsx).
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/features/usuario/data.ts`

- **WEB-200** · morto · baixa (linhas 14): Export `bancosResumo` sem uso (live.tsx monta o próprio). Remover.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/features/usuario/live.tsx`

- **WEB-201** · camada · média (linhas 29-32,59-70): Conta bancos pelos nomes diferentes de `GET /v1/accounts` e compara com o limite de conexões do plano: duas conexões no mesmo banco contam 1. A API deve devolver `usage.bankConnections {used, limit}` em `GET /v1/me/plan`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-202** · camada · baixa (linhas 22-27,62-64): Primeiro nome e iniciais derivados no front. `GET /v1/me` pode devolver `firstName` e `initials`.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-203** · bug · baixa (linhas 67-69): Mostra 0 bancos e 0 notificações enquanto carrega ou quando falha. Usar `null` e "—".
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)
- **WEB-204** · front · média (linhas 38-72): `useUser` dispara 4 leituras (me, plano, contas, não lidas) para quem só quer o nome. Separar `useAccountIdentity` (nome, iniciais) dos contadores do shell.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/hooks/.gitkeep`

- **WEB-092** · morto · baixa: Pasta já tem arquivos; .gitkeep desnecessário.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `src/hooks/use-tween.ts`

- **WEB-093** · bug · média (linhas 11-14): Ignora a opção 'Reduzir animações' do app (só olha prefers-reduced-motion). Usar o helper único (ver count-up-numbers.tsx).
  - Situação: corrigido: prefersReducedMotion em lib/reduced-motion.ts

### `src/lib/api-query.ts`

- **WEB-094** · tipos · baixa (linhas 20-93): Funções exportadas sem tipo de retorno (apiKey, prefetchApi, invalidateApi, markApiStale). Declarar.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `src/lib/api.ts`

- **WEB-095** · erro · média (linhas 115, 176): fetch sem limite de tempo em apiRequest e apiDownload: se a API aceitar a conexão e não responder, a tela fica em 'carregando' para sempre (o tratamento de TimeoutError da linha 127 nunca é usado por elas). Usar AbortSignal.any([signal, AbortSignal.timeout(60_000)]): a API de teste leva até ~50 s para acordar. Não pôr limite total no apiStream (chat em streaming).
  - Situação: corrigido
- **WEB-096** · duplicação · média (linhas 107-186): Montagem da URL, cabeçalho de autorização e tratamento de falha de rede repetidos em apiRequest, apiStream e apiDownload; em apiDownload o catch vira sempre 'network', mesmo com tempo esgotado. Extrair um send(path, init) único que devolve a Response ou lança ApiError.
  - Situação: corrigido

### `src/lib/env.ts`

- **WEB-097** · erro · média (linhas fim (isLive)): Com só 1 ou 2 das 3 variáveis NEXT_PUBLIC_* o site publicado cai em silêncio no protótipo, sem login e com dados de exemplo. Lançar erro no build quando alguma existe e outra falta.
  - Situação: corrigido: configuração incompleta falha no build

### `src/lib/live-format.ts`

- **WEB-098** · tipos · baixa (linhas 34-111): monthLabels, labelsOfMonth, relativeDay, since e outras exportadas sem tipo de retorno. Declarar.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `src/lib/money-input.ts`

- **WEB-099** · morto · baixa (linhas 15): Segunda condição nunca é falsa quando a primeira é verdadeira (2 casas x 3 casas). Apagar.
  - Situação: corrigido: código morto removido e tipos de retorno declarados

### `src/lib/navigation.ts`

- **WEB-100** · bug · alta (linhas 107-108, 112-125): /investimentos/duplicidade casa com a regex de ativo e /gastos/futuros/novo não está em isForm: as duas ficam com bottomNav true, mas têm barra de ação fixa (bottom-0 z-20) e a BottomNav (mesmo z-20, 84 px, depois no DOM) cobre os botões Confirmar/Salvar no celular. Incluir as duas em isForm e 'duplicidade' na lista de exclusão da linha 108; criar navigation.test.ts com as duas rotas.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/lib/utils.ts`

- **WEB-102** · bug · baixa (linhas 14-37): Falta '10' na escala de texto do tailwind-merge, embora text-10 exista em globals.css e seja usado (holdings-browser.tsx:94, 120): cn('text-10', 'text-caption') pode descartar o tamanho. Acrescentar '10'.
  - Situação: corrigido (commit próprio)

### `src/stores/reset-account.ts`

- **WEB-103** · camada · baixa (linhas 1): Store importa feature. Fazer cada store registrar o próprio reset ou mover para features/acesso.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/stores/saved-simulations.ts`

- **WEB-104** · camada · baixa (linhas 4, 13-16): Importa tipo de features/simulador e o comentário 'Ainda não há API' está errado (com login já usa /v1/simulations). Mover para features/simulador e dizer que é só do protótipo.
  - Situação: corrigido na refatoração da funcionalidade (dados prontos em /v1/screens, tela só renderiza)

### `src/stores/settings.ts`

- **WEB-105** · contrato · média (linhas 11-13, 35-46): Canais de notificação ficam só neste navegador, mas a API já tem GET/PATCH /v1/me/notification-settings: desligar um aviso em Configurações não desliga nada no servidor. Ler e gravar pela API; aqui ficam só tamanho do texto, animação e ocultar valores. Corrigir o comentário.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

### `src/styles/.gitkeep`

- **WEB-106** · morto · baixa: Pasta vazia e sem uso (o CSS está em src/app/globals.css). Apagar a pasta.
  - Situação: corrigido na etapa de acesso, planos, perfil, notificações e primeiros passos (dados prontos em /v1/screens; o que a API ainda não oferece fica só no protótipo e está em pendencias.md)

## Mapa das telas e endpoints

Ver `telas.md`.

## Sem problemas

- `.env.example`
- `.gitignore`
- `.husky/commit-msg`
- `.husky/pre-commit`
- `.nvmrc`
- `.prettierignore`
- `commitlint.config.js`
- `postcss.config.mjs`
- `prettier.config.js`
- `scripts/generate-globe-dots.mjs`
- `src/app/(app)/alertas/novo-preco/page.tsx`
- `src/app/(app)/alertas/page.tsx`
- `src/app/(app)/assinaturas/[id]/page.tsx`
- `src/app/(app)/assinaturas/calendario/page.tsx`
- `src/app/(app)/assinaturas/page.tsx`
- `src/app/(app)/conversas/[id]/page.tsx`
- `src/app/(app)/conversas/conversas-screen.tsx`
- `src/app/(app)/conversas/page.tsx`
- `src/app/(app)/error.tsx`
- `src/app/(app)/gastos/categorias/[categoria]/page.tsx`
- `src/app/(app)/gastos/futuros/novo/page.tsx`
- `src/app/(app)/gastos/futuros/page.tsx`
- `src/app/(app)/gastos/lancamentos/[id]/page.tsx`
- `src/app/(app)/gastos/lancamentos/page.tsx`
- `src/app/(app)/gastos/page.tsx`
- `src/app/(app)/investimentos/[ativo]/detalhes/page.tsx`
- `src/app/(app)/investimentos/[ativo]/eventos/page.tsx`
- `src/app/(app)/investimentos/[ativo]/grafico/page.tsx`
- `src/app/(app)/investimentos/[ativo]/page.tsx`
- `src/app/(app)/investimentos/bens/[bem]/page.tsx`
- `src/app/(app)/investimentos/duplicidade/duplicidade-screen.tsx`
- `src/app/(app)/investimentos/duplicidade/page.tsx`
- `src/app/(app)/investimentos/novo/page.tsx`
- `src/app/(app)/investimentos/page.tsx`
- `src/app/(app)/investimentos/posicoes/page.tsx`
- `src/app/(app)/layout.tsx`
- `src/app/(app)/metas/[id]/page.tsx`
- `src/app/(app)/metas/page.tsx`
- `src/app/(app)/page.test.tsx`
- `src/app/(app)/page.tsx`
- `src/app/(app)/perfil/editar/page.tsx`
- `src/app/(app)/perfil/investidor/resultado/page.tsx`
- `src/app/(app)/perfil/page.tsx`
- `src/app/(app)/perfil/senha/page.tsx`
- `src/app/(app)/previa/[estado]/[[...rota]]/page.tsx`
- `src/app/(app)/relatorio/linha-do-tempo/page.tsx`
- `src/app/(app)/relatorio/page.tsx`
- `src/app/(app)/simulador/corte/page.tsx`
- `src/app/(app)/simulador/objetivo/page.tsx`
- `src/app/(app)/simulador/page.tsx`
- `src/app/(onboarding)/boas-vindas/criar/page.tsx`
- `src/app/(onboarding)/boas-vindas/page.tsx`
- `src/app/(onboarding)/entrar/email/page.tsx`
- `src/app/(onboarding)/entrar/esqueci/page.tsx`
- `src/app/(onboarding)/entrar/nova-senha/page.tsx`
- `src/app/(onboarding)/entrar/page.tsx`
- `src/app/(onboarding)/onboarding/avisos/page.tsx`
- `src/app/(onboarding)/onboarding/bancos/[banco]/conectando/page.tsx`
- `src/app/(onboarding)/onboarding/bancos/[banco]/erro/page.test.tsx`
- `src/app/(onboarding)/onboarding/cpf/page.tsx`
- `src/app/(onboarding)/onboarding/layout.tsx`
- `src/app/(onboarding)/onboarding/perfil/[pergunta]/page.tsx`
- `src/app/(onboarding)/onboarding/perfil/page.tsx`
- `src/app/(onboarding)/onboarding/perfil/resultado/page.tsx`
- `src/app/(onboarding)/onboarding/plano/page.tsx`
- `src/app/(onboarding)/privacidade/page.tsx`
- `src/app/(onboarding)/termos/page.tsx`
- `src/app/layout.tsx`
- `src/app/providers.tsx`
- `src/components/charts/chart-box.tsx`
- `src/components/charts/chart-fit.tsx`
- `src/components/charts/inspector.tsx`
- `src/components/charts/line-series.test.ts`
- `src/components/layout/account-actions.test.tsx`
- `src/components/layout/account-actions.tsx`
- `src/components/layout/brand.tsx`
- `src/components/layout/chat-panel.tsx`
- `src/components/layout/chat-sheet.tsx`
- `src/components/layout/conversar-fab.tsx`
- `src/components/layout/mobile-header.tsx`
- `src/components/layout/page.tsx`
- `src/components/layout/privacy-toggle.tsx`
- `src/components/layout/rail.tsx`
- `src/components/layout/settings-effects.tsx`
- `src/components/layout/user-chip.tsx`
- `src/components/states/screen-state.ts`
- `src/components/states/skeleton.test.tsx`
- `src/components/states/skeleton.tsx`
- `src/components/ui/bank-mark.tsx`
- `src/components/ui/breadcrumb.tsx`
- `src/components/ui/button.tsx`
- `src/components/ui/card.tsx`
- `src/components/ui/chip.ts`
- `src/components/ui/collapse.tsx`
- `src/components/ui/confirm-dialog.tsx`
- `src/components/ui/count-badge.tsx`
- `src/components/ui/detail-list.tsx`
- `src/components/ui/empty-state.tsx`
- `src/components/ui/filter-chips.tsx`
- `src/components/ui/form-sections.tsx`
- `src/components/ui/guide-panel.tsx`
- `src/components/ui/icon-button.tsx`
- `src/components/ui/icon.tsx`
- `src/components/ui/list-filter.tsx`
- `src/components/ui/list-row.tsx`
- `src/components/ui/note.tsx`
- `src/components/ui/panel.tsx`
- `src/components/ui/pending-link-button.tsx`
- `src/components/ui/pill-toggle.tsx`
- `src/components/ui/presence.tsx`
- `src/components/ui/progress-bar.tsx`
- `src/components/ui/search-field.tsx`
- `src/components/ui/section-header.tsx`
- `src/components/ui/segmented-control.tsx`
- `src/components/ui/segmented-tiles.tsx`
- `src/components/ui/slide-cell.tsx`
- `src/components/ui/sliding-group.tsx`
- `src/components/ui/spinner.tsx`
- `src/components/ui/stat-tile.tsx`
- `src/components/ui/switch.tsx`
- `src/components/ui/tag.tsx`
- `src/components/ui/text-link.tsx`
- `src/components/ui/toggle-chips.tsx`
- `src/features/acesso/auth-password.test.ts`
- `src/features/acesso/components/code-form.test.tsx`
- `src/features/acesso/components/login-form.test.tsx`
- `src/features/acesso/components/password-forms.test.tsx`
- `src/features/acesso/components/session-gate.test.ts`
- `src/features/acesso/components/session-gate.tsx`
- `src/features/acesso/components/signup-form.test.tsx`
- `src/features/acesso/components/social-buttons.tsx`
- `src/features/acesso/data.ts`
- `src/features/alertas/components/alert-history-list.tsx`
- `src/features/alertas/components/new-price-alert-screen.tsx`
- `src/features/alertas/components/precos-screen.tsx`
- `src/features/alertas/components/price-alert-list.tsx`
- `src/features/alertas/data.ts`
- `src/features/alertas/price-alerts.ts`
- `src/features/alocacao/components/donut-arcs.tsx`
- `src/features/alocacao/components/donut.tsx`
- `src/features/alocacao/components/fitted-text.tsx`
- `src/features/alocacao/prototype.ts`
- `src/features/assinaturas/live.test.ts`
- `src/features/assinaturas/types.ts`
- `src/features/ativo/live.test.ts`
- `src/features/bens/live.test.ts`
- `src/features/conversas/components/conversation-search.tsx`
- `src/features/conversas/components/open-chat.tsx`
- `src/features/conversas/components/rich-text.test.tsx`
- `src/features/conversas/components/thread-status.tsx`
- `src/features/conversas/format.test.ts`
- `src/features/conversas/sse.test.ts`
- `src/features/conversas/sse.ts`
- `src/features/gastos/components/chart-legend.tsx`
- `src/features/gastos/components/ledger-list.tsx`
- `src/features/gastos/components/month-picker.tsx`
- `src/features/gastos/components/teto-meter.tsx`
- `src/features/gastos/components/transaction-days.tsx`
- `src/features/gastos/components/transaction-list.tsx`
- `src/features/gastos/context.tsx`
- `src/features/gastos/layout.ts`
- `src/features/gastos/live-tetos.test.ts`
- `src/features/gastos/live.test.ts`
- `src/features/gastos/prototype.ts`
- `src/features/gastos/tetos.ts`
- `src/features/guara/identity.ts`
- `src/features/inicio/components/cash-flow-chart.test.ts`
- `src/features/inicio/components/overview-cards.tsx`
- `src/features/inicio/components/pending-card.test.tsx`
- `src/features/inicio/components/summary-card.tsx`
- `src/features/inicio/layout.ts`
- `src/features/inicio/live.test.ts`
- `src/features/inicio/types.ts`
- `src/features/investimentos/components/duplicates-note.tsx`
- `src/features/investimentos/components/investment-type-picker.tsx`
- `src/features/investimentos/components/positions-accordion.test.tsx`
- `src/features/investimentos/components/risk-dialog.tsx`
- `src/features/investimentos/context.tsx`
- `src/features/investimentos/globe/dots.ts`
- `src/features/investimentos/performance.test.ts`
- `src/features/investimentos/performance.ts`
- `src/features/investimentos/types.ts`
- `src/features/layout/components/layout-edit-bar.tsx`
- `src/features/layout/layout-editor.test.tsx`
- `src/features/layout/model.test.ts`
- `src/features/metas/live.test.ts`
- `src/features/notificacoes/components/notification-list.tsx`
- `src/features/novo/components.tsx`
- `src/features/onboarding/components/access-panel.tsx`
- `src/features/onboarding/components/bank-picker.test.tsx`
- `src/features/onboarding/components/connecting-steps.test.tsx`
- `src/features/onboarding/components/cpf-step.test.tsx`
- `src/features/onboarding/components/duplicates-notice.tsx`
- `src/features/onboarding/components/leave-onboarding.tsx`
- `src/features/onboarding/components/malvo-consent.tsx`
- `src/features/onboarding/components/malvo-screens.tsx`
- `src/features/onboarding/components/notices-screen.test.tsx`
- `src/features/onboarding/components/onboarding-shell.tsx`
- `src/features/onboarding/components/plan-step.test.tsx`
- `src/features/onboarding/components/profile-question.test.tsx`
- `src/features/onboarding/components/profile-question.tsx`
- `src/features/onboarding/components/profile-result.test.tsx`
- `src/features/onboarding/components/question-step.tsx`
- `src/features/onboarding/questionnaire.mock.ts`
- `src/features/onboarding/questionnaire.test.ts`
- `src/features/perfil/components/cpf-readonly.tsx`
- `src/features/perfil/components/icon-row-list.tsx`
- `src/features/perfil/components/profile-today.tsx`
- `src/features/perfil/components/redo-parts.tsx`
- `src/features/perfil/components/section-row.tsx`
- `src/features/perfil/components/settings-screen.test.tsx`
- `src/features/perfil/planos.test.ts`
- `src/features/projecao/api.ts`
- `src/features/projecao/components/new-planned-screen.tsx`
- `src/features/projecao/components/next-months-block.tsx`
- `src/features/projecao/components/planned-expense-form.tsx`
- `src/features/projecao/components/projection-bars.tsx`
- `src/features/projecao/components/projection-view.tsx`
- `src/features/projecao/format.ts`
- `src/features/projecao/projecao.test.tsx`
- `src/features/relatorio/components/full-timeline.tsx`
- `src/features/relatorio/components/report-chat-aside.tsx`
- `src/features/relatorio/view.ts`
- `src/features/simulador/build.test.tsx`
- `src/features/simulador/components/projection-chart.tsx`
- `src/features/simulador/components/save-simulation.test.tsx`
- `src/features/simulador/components/simulator-nav.tsx`
- `src/features/simulador/components/simulator-page.tsx`
- `src/features/simulador/lib/finance.ts`
- `src/features/simulador/live.test.ts`
- `src/features/usuario/live.test.tsx`
- `src/hooks/use-active-indicator.ts`
- `src/lib/api.test.ts`
- `src/lib/banks.ts`
- `src/lib/bar-width.test.ts`
- `src/lib/bar-width.ts`
- `src/lib/cpf.test.ts`
- `src/lib/cpf.ts`
- `src/lib/format/currency.test.ts`
- `src/lib/format/currency.ts`
- `src/lib/format/date.test.ts`
- `src/lib/format/date.ts`
- `src/lib/format/empty.ts`
- `src/lib/format/index.ts`
- `src/lib/live-format.test.ts`
- `src/lib/money-input.test.ts`
- `src/lib/password.test.ts`
- `src/lib/password.ts`
- `src/lib/phone.test.ts`
- `src/lib/phone.ts`
- `src/lib/query-persist.test.ts`
- `src/lib/rem.ts`
- `src/lib/supabase.ts`
- `src/proxy.ts`
- `src/stores/auth-flow.ts`
- `src/stores/chat-panel.ts`
- `src/stores/gastos-month.ts`
- `src/stores/onboarding-banks.ts`
- `src/stores/privacy.ts`
- `src/stores/profile-answers.ts`
- `src/stores/reset-account.test.ts`
- `src/types/index.ts`
- `tsconfig.json`
- `vercel.json`
- `vitest.config.ts`
- `vitest.setup.ts`
