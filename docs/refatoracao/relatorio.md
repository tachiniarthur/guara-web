# Relatório da refatoração e da auditoria de segurança

30/12/2026 · branch `refactor/full-review-and-security-audit` nos dois repositórios, sem push.

**Em resumo**

- O site lê uma rota por tela, com números calculados e textos prontos pela API, e só desenha.
- A auditoria não encontrou acesso indevido entre contas. Achou 1 falha alta, já corrigida: uma data muito antiga
  numa assinatura parava a API para todos.
- Lint, tipos, build e testes passam. Os testes foram de 1.138 para 1.445.
- **Para publicar, a API vai antes do site.** Confira a lista em "O que depende de você".

| Verificação                                  | Linha de base        | Agora                                      |
| -------------------------------------------- | -------------------- | ------------------------------------------ |
| API: testes unitários                        | 645 (89 suítes)      | 845 (116 suítes)                           |
| API: ponta a ponta                           | 223 de 224           | 259 de 259                                 |
| Site: testes                                 | 270                  | 341 (79 arquivos)                          |
| Lint, tipos, build, estilo                   | passam               | passam                                     |
| Vulnerabilidades em dependências de produção | 5 na API, 48 no site | 0                                          |
| JavaScript do Início                         | 473 KB               | 345 KB (comprimido)                        |
| Commits                                      | —                    | 60 na API, 51 no site, mais a documentação |

Foram revisados 1.621 arquivos (882 na API, 739 no site) e registrados 739 achados na revisão, todos com situação em
`achados.md` e `seguranca.md` de cada repositório.

## O que mudou por funcionalidade

As rotas antigas da API continuam iguais, porque o app mobile usa. As novas são 49, todas em `/v1/screens`.

| Tela                  | Antes (chamadas da tela)                                                | Agora                                            | Conta que saiu do site                                              |
| --------------------- | ----------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------- |
| Menu e cabeçalhos     | 4: perfil, plano, contas, não lidas                                     | `/shell`                                         | bancos distintos, resumo do limite                                  |
| Início                | 12: painel, insights (3), tetos, lançamentos, anomalias, metas…         | `/home`                                          | acumulados, previsão, variações, ordem das pendências               |
| Gastos                | mais de 10: gasto diário de 4 meses, mensal, tetos, contas, categorias… | `/spending`; gastos futuros à parte              | ritmo do mês, média, dia da semana, maiores categorias, "outros"    |
| Lançamentos           | 5, e o total do último dia saía parcial                                 | `/transactions`, `/transactions/days`            | agrupar e somar por dia, juntar conta, categoria e aviso            |
| Lançamento, Categoria | 5 e 6                                                                   | uma rota cada                                    | porcentagens, subcategorias, avisos do teto                         |
| Tetos                 | 7: resumo e 6 meses de gasto                                            | `/budgets` (+ `/:id`, `/options`, `/preview`)    | situação, falta, histórico                                          |
| Alertas, preços       | 3 e 2                                                                   | `/alerts`, `/price-alerts` (+ `/:id`)            | progresso, distância, mínima e máxima                               |
| Assinaturas           | 3, e o detalhe achava cobranças pelo nome no texto                      | `/subscriptions` (+ `/calendar`, `/:id`)         | calendário, totais, custo no ano                                    |
| Investimentos         | 8                                                                       | `/investments` (+ `/performance`, `/positions`…) | maiores posições, exposição por país, bens, variação                |
| Página do ativo       | 3                                                                       | `/investments/positions/:id` e filhas            | faixa de 52 semanas, período, proventos por cota                    |
| Alocação              | 3                                                                       | `/investments/allocation` (+ `/profiles`)        | distância do alvo                                                   |
| Metas                 | 4                                                                       | `/goals` (+ `/:id`, `/preview`…)                 | soma, situação, marcos, prévia                                      |
| Relatório             | até 20                                                                  | `/report`, `/report/timeline`                    | saldo de trás para a frente, projeção, comparação                   |
| Simulador             | 6, e a simulação rodava no navegador                                    | `/simulator/*`                                   | todas as contas do simulador                                        |
| Notificações, Planos  | dados de exemplo                                                        | `/notifications`, `/plans`                       | passaram a ser reais                                                |
| Perfil, Configurações | perfil, contas e dados de exemplo                                       | `/profile`                                       | bancos, avisos, exportar dados e excluir conta passaram a ser reais |

**Na API:** consultas SQL foram para os repositories; serviços grandes foram divididos (carteira, movimentações, metas,
simulações, cotações); a formatação ficou em `shared/format`; tetos por conta usam a mesma trava; o painel deixou de ter
cache. **No site:** acabaram os pares `data.ts`/`live.ts`/`context.tsx`; tipos e schemas são gerados do contrato; o lint
recusa importação no sentido errado.

## O que a pessoa percebe

### Erros corrigidos

Os principais. A lista completa, um por um, está em `achados.md` dos dois repositórios.

- **Saldo e fluxo:** o saldo do começo do período não conta mais compra no cartão; a variação do mês não conta aporte
  nem posição cadastrada depois; o gráfico do ano começa no primeiro mês com movimento e as médias ignoram o que veio
  antes.
- **Lançamentos e tetos:** a busca olha o mês inteiro; excluir teto e alerta passou a excluir; editar teto e alerta passou
  a salvar; alerta em dólar não aparece mais em reais; "Sem categoria" não mostra o teto total; só a segunda de duas
  compras iguais gera aviso.
- **Assinaturas:** cobrança do dia 31 volta ao dia 31; assinatura parada não mostra próxima cobrança; a cadastrada à mão
  não pega compra de nome parecido.
- **Metas e simulador:** o simulador usa as contas da API; "Transformar em meta" leva o valor corrigido pela inflação;
  prazos curtos contam os meses certos.
- **Investimentos:** a foto do dia não é gravada menor quando a fonte cai; a compra de ativo dos EUA mantém a data;
  "exterior" não inclui cripto.
- **Plano Básico:** Gastos, Tetos e Relatório abrem sem erro e dizem o que o plano mostra; meses fora do plano não
  aparecem mais como R$ 0,00.
- **Chat:** resposta que não chegou tem "Perguntar de novo"; parar mantém o texto; o que foi digitado não se perde.
- **Telas:** falha ao atualizar mantém o que estava; "ocultar valores" cobre dólar, "mi", o simulador e o que chega
  depois; "Reduzir animações" vale em todas; nomes no gráfico de saldo não se sobrepõem.

### Passou a ser de verdade numa conta real

Notificações, planos com uso e cobrança, avisos por canal e tipo, bancos conectados, baixar meus dados, sair de todos os
aparelhos e excluir a conta. O que a API ainda não faz (renovar banco, trocar foto e e-mail, biometria, pausar alerta)
saiu das telas com login e continua no protótipo, registrado em `docs/contexto/08-funcionalidades-futuras.md`.

### Limites novos

- 409: 500 posições, 100 bens, 100 alertas ativos, 100 simulações, 200 gastos futuros e 200 assinaturas manuais. Editar
  posição do Open Finance também responde 409.
- 429 por dia e por conta: 20 relatórios, 100 reaplicações de regra, 200 conversas, 300 movimentações, 500 gastos futuros,
  entre outros.
- Meta com prazo de até 100 anos. Seis senhas erradas travam só aquela conta naquele IP, por 5 minutos.
- Ao reabrir o site, só a abertura das abas aparece na hora, e só no mesmo dia.
- Sem internet, a conta continua aberta e nada se perde. Sair funciona mesmo sem rede.

## Segurança

| Severidade | API: achados | API: corrigidos | Site: achados | Site: corrigidos |
| ---------- | -----------: | --------------: | ------------: | ---------------: |
| Crítica    |            0 |               0 |             0 |                0 |
| Alta       |            5 |               5 |             1 |                1 |
| Média      |           20 |              16 |             7 |                6 |
| Baixa      |           23 |              17 |             6 |                5 |
| Informação |            7 |               2 |             4 |                1 |

Os que não foram corrigidos no código estão justificados: dependem de configuração de produção, de migração ou de decisão
sua. As falhas altas, todas corrigidas e com teste:

1. **Data antiga numa assinatura parava a API** para todos os usuários.
2. **Log com dado financeiro:** um erro de banco gravava no log a descrição, o texto do chat ou o índice do CPF.
3. **Meses fora do plano** podiam ser lidos pelo resumo de tetos e pelo assistente (três achados da mesma falha).
4. **"Ocultar valores" não escondia** o que chegava depois de a tela abrir.

Entre as médias corrigidas: sair sem internet deixava o token no navegador; "Sair de todos os aparelhos" podia falhar em
silêncio; o login guardava tokens no Redis por 24 h; a conexão com o banco não exigia TLS; faltavam CSP e HSTS; a cópia
dos dados levava campos internos; relatório podia sobrar depois de excluir a conta; testes e dados fictícios podiam
rodar num banco remoto.

O Semgrep rodou de novo no fim, sem achado real. Nenhum segredo foi encontrado no código. Detalhes, exploração e correção
de cada um em `docs/refatoracao/seguranca.md` dos dois repositórios.

## O que depende de você

1. Revisar e subir as duas branches. **API primeiro, depois o site.**
2. No Supabase remoto: limite de login por IP, senha mínima, confirmação de e-mail, `secure_password_change` e
   "Enforce SSL".
3. No Render: conferir quantos proxies há antes da API e, em produção, usar `REQUIRE_EXTERNAL_KEYS=true`.
4. Gerar e aplicar três migrações propostas (o SQL está em `guara-api/docs/refatoracao/pendencias.md`).
5. Trocar a senha das contas fictícias do banco de teste, se ele ficar aberto ao público.
6. Decidir: pedir a senha de novo para excluir a conta e baixar os dados; CPF já usado por outra conta; teto diário global
   de IA.
7. No app mobile: tratar as respostas 409 e 429 novas.

A lista completa está em `pendencias.md` de cada repositório.

## O que não foi conferido

- Nada foi testado contra produção, contra o banco de teste remoto nem com os fornecedores de verdade (Open Finance,
  cotações, IA, e-mail e push).
- O app mobile não está nestes repositórios. As rotas que ele usa foram comparadas com as de antes, sem o app rodando.
- A aparência do PDF com várias páginas e a renovação de um alerta já disparado foram conferidas só por teste.
- Várias skills pedidas não existem neste ambiente. A lista e o que foi feito no lugar estão em `decisoes.md`.
