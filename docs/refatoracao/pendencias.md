# Pendências (guara-web)

O que depende de produção, de decisão de produto ou de dado que a API ainda não tem. As da API, com as
migrações propostas e a configuração de produção, estão em
`guara-api/docs/refatoracao/pendencias.md`.

## Para publicar

1. Revisar e subir a branch `refactor/full-review-and-security-audit` (nada foi enviado).
2. **Publicar a API antes do site.**
3. Conferir na Vercel que as três variáveis `NEXT_PUBLIC_*` existem: com só parte delas o build falha.

## Segurança que depende do projeto remoto

- **Trocar a senha sem a atual.** Ligue `secure_password_change` no Supabase e faça o site pedir o
  código de reautenticação. Os dois precisam ir juntos, senão a troca de senha para de funcionar.
- **Regras de senha** (`password_requirements`): hoje só o formulário confere.
- **Pedir a senha de novo** para excluir a conta e baixar os dados.
- **Validade do código:** a tela diz 10 minutos e o Supabase aceita por 1 hora.
- **A busca de lançamentos fica no endereço** e vai para o histórico do navegador. Trocar exige outra
  forma de voltar à lista filtrada.
- **CSP com `nonce`** exigiria montar as páginas a cada pedido.

## Falta dado ou rota na API

- **Bancos:** renovar, atualizar, desconectar e conectar de verdade nos primeiros passos (Open Finance).
- **Conta:** trocar e-mail, foto e cor do avatar, lista de aparelhos com acesso, biometria e bloqueio.
- **Planos:** compra e cancelamento reais.
- **Avisos:** matriz por tipo e canal; avisos de teto configuráveis (WEB-246); pausar alerta de preço.
- **Relatório:** saldo histórico das contas (WEB-455), período personalizado e a conversa ao lado.
- **Lançamentos:** os menus de mês, "Categorias" e "Saídas e entradas" da lista ainda não abrem (WEB-227,
  WEB-233). A busca e o filtro por banco funcionam.
- **Simulador:** abrir a simulação salva com os números (WEB-470); salvar aposentadoria na conta (falta
  a idade); levar o valor do corte para um teto novo.
- **Primeiros passos:** progresso real de cada item (WEB-286).
- **Assinaturas:** a pendência de uma que subiu de preço fica em "Precisa de você" sem prazo (WEB-295).
- **Investimentos:** alocação em 5 grupos; bem sem dívida informada aparece como "Quitado" (WEB-422).

## Decisões de produto

- Faixas de cor dos tetos: a tela usa 70% e 100%, e os avisos saem em 80% e 100% (WEB-242).
- O histórico do teto compara com o limite de hoje, porque a API não guarda o de cada mês (WEB-274).
- O teto total não aparece na lista de tetos por categoria (WEB-273).
- Comparação do mês em andamento com o mês anterior inteiro ou até o mesmo dia (WEB-291).
- O seletor de mês de Gastos oferece ao Básico meses que o plano não abre; a tela explica.
- A reserva de emergência é reconhecida pelo nome da meta (WEB-488).
- Textos de planos prometem "Excel"; a exportação é em CSV e PDF.
- Quando a pessoa para a resposta do Guará, o aviso é o mesmo de conexão interrompida.

## Dependências

- **Vulnerabilidades só de desenvolvimento:** 2 moderadas (`minimatch`, do `eslint-config-next`), que
  exigem versão major.
- **`overrides` em `pnpm-workspace.yaml`:** tire quando o `@hey-api/openapi-ts` tiver versão nova.
