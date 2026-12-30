import type { NotificationItem, NotificationsSummary } from "./notifications-screen";

/** Os avisos do usuário de exemplo, no formato da resposta da API. */
export const PROTOTYPE_SUMMARY: NotificationsSummary = {
  unreadCount: 3,
  unreadLabel: "3 novas",
  channels: [
    { label: "Tetos de gasto", value: "Celular e e-mail" },
    { label: "Alertas de preço", value: "Celular e e-mail" },
    { label: "Compras fora do padrão", value: "Celular e e-mail" },
  ],
  month: {
    subtitle: "Avisos enviados em setembro",
    items: [
      { label: "Tetos de gasto", value: "3 avisos" },
      { label: "Compras fora do padrão", value: "1, esperando resposta" },
      { label: "Assinaturas", value: "1 aumento de preço" },
      { label: "Bancos", value: "1 autorização vencendo" },
    ],
  },
};

export type PrototypeNotification = NotificationItem & {
  topic: "spending" | "investments" | "account";
};

export const PROTOTYPE_NOTIFICATIONS: PrototypeNotification[] = [
  {
    id: "fora-do-padrao",
    type: "unusual_transaction",
    title: "Compra de R$ 1.249,90 às 02:14",
    text: "Loja de eletrônicos · 3,8x sua média",
    meta: "Lobo Guará · Fora do padrão · Hoje, 02:15",
    isUnread: true,
    target: { kind: "transaction", id: "eletronicos-online", label: "Revisar" },
    topic: "spending",
  },
  {
    id: "teto-transporte",
    type: "budget_threshold_reached",
    title: "Transporte chegou a 86% do teto",
    text: "Faltam R$ 63,60 até o limite do mês",
    meta: "Lobo Guará · Gastos",
    isUnread: true,
    target: { kind: "budget", id: "transporte", label: "Ver" },
    topic: "spending",
  },
  {
    id: "teto-lazer",
    type: "budget_exceeded",
    title: "Lazer passou do teto",
    text: "R$ 38,20 acima do limite do mês",
    meta: "Lobo Guará · Gastos",
    isUnread: true,
    target: { kind: "budget", id: "lazer", label: "Ver" },
    topic: "spending",
  },
  {
    id: "itau",
    type: "consent_expiring",
    title: "Itaú: a autorização termina em 26 de outubro",
    text: "Depois disso, gastos e saldo do Itaú param de atualizar",
    meta: "Conta · Bancos conectados",
    isUnread: false,
    target: { kind: "banks", id: null, label: "Renovar" },
    topic: "account",
  },
  {
    id: "alimentacao-700",
    type: "budget_threshold_reached",
    title: "Alimentação chegou a R$ 700 (2º de 3 avisos)",
    text: "Teto de R$ 1.000",
    meta: "Lobo Guará · Gastos · 21 set, 19:02",
    isUnread: false,
    target: null,
    topic: "spending",
  },
  {
    id: "transporte-300",
    type: "budget_threshold_reached",
    title: "Transporte chegou a R$ 300 (1º de 2 avisos)",
    text: "Teto de R$ 450",
    meta: "Lobo Guará · Gastos · 17 set, 08:41",
    isUnread: false,
    target: null,
    topic: "spending",
  },
  {
    id: "alimentacao-500",
    type: "budget_threshold_reached",
    title: "Alimentação chegou a R$ 500 (1º de 3 avisos)",
    text: "Teto de R$ 1.000",
    meta: "Lobo Guará · Gastos · 12 set, 13:48",
    isUnread: false,
    target: null,
    topic: "spending",
  },
];
