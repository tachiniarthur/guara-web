import type { IconName } from "@/components/ui/icon";

import type { ProfileScreenData } from "./profile-screen";

/** Meu perfil do usuário de exemplo, no formato da resposta da API. */
export const PROTOTYPE_PROFILE: ProfileScreenData = {
  account: { displayName: "Arthur", phone: "+5511987654321", cpfMasked: null },
  investorProfile: {
    label: "Moderado",
    detail: "Respondido em 23 set 2026 · vale só para Investimentos",
  },
  banks: {
    planName: "Plus",
    used: 2,
    limit: 4,
    usageLabel: "2 de 4",
    remainingLabel: "Você ainda tem 2 conexões no seu plano",
    connections: [
      {
        id: "nubank",
        institutionName: "Nubank",
        health: "working",
        healthLabel: "Funcionando",
        message: [
          {
            text: "Tudo certo. Seus gastos e saldo do Nubank chegam sozinhos, várias vezes ao dia. Não precisa fazer nada.",
            isEmphasized: false,
          },
        ],
        scope: ["Conta", "Cartão de crédito", "Investimentos"],
        lastSyncedLabel: "Hoje, 14:30",
        consentExpiresLabel: "23/09/2027",
      },
      {
        id: "itau",
        institutionName: "Itaú",
        health: "attention",
        healthLabel: "Renove em breve",
        message: [
          { text: "A autorização termina em ", isEmphasized: false },
          { text: "26 de outubro", isEmphasized: true },
          {
            text: ". Depois disso, gastos e saldo do Itaú param de atualizar. Renovar leva 1 minuto no app do banco.",
            isEmphasized: false,
          },
        ],
        scope: ["Conta", "Cartão de crédito", "Investimentos"],
        lastSyncedLabel: "Hoje, 14:28",
        consentExpiresLabel: "26/10/2026",
      },
    ],
  },
};

type SignedInDevice = {
  id: string;
  icon: IconName;
  name: string;
  detail: string;
  lastSeen: string;
  isCurrent: boolean;
};

/** Aparelhos com acesso: só no protótipo, porque a API ainda não lista as sessões da conta. */
export const PROTOTYPE_DEVICES: SignedInDevice[] = [
  {
    id: "iphone",
    icon: "phone",
    name: "iPhone 16",
    detail: "Este aparelho · São Paulo",
    lastSeen: "Agora",
    isCurrent: true,
  },
  {
    id: "macbook",
    icon: "laptop",
    name: "MacBook Air",
    detail: "Navegador · São Paulo",
    lastSeen: "Ontem, 21:40",
    isCurrent: false,
  },
];
