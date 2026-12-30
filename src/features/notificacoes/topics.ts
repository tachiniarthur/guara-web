import type { NotificationTopic } from "./notifications-screen";

/** Os filtros da lista, na ordem da tela. */
export const TOPICS: { value: NotificationTopic; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "spending", label: "Gastos" },
  { value: "investments", label: "Investimentos" },
  { value: "account", label: "Conta" },
];
