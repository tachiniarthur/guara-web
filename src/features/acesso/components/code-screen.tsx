import { Suspense } from "react";

import { AccessIntro, AccessShell } from "@/components/layout/onboarding-shell";
import { BackLink } from "@/components/ui/back-link";

import type { CodePurpose } from "../use-code-verification";
import { CodeForm } from "./code-form";

const TEXTS: Record<CodePurpose, { back: string; title: string; text: string }> = {
  sign_up: {
    back: "/boas-vindas/criar",
    title: "Confirme seu e-mail",
    text: "Para criar sua conta, digite os 6 números que enviamos. O código vale por 10 minutos.",
  },
  recover_password: {
    back: "/entrar/esqueci",
    title: "Digite o código",
    text: "Enviamos 6 números para o seu e-mail. Depois de confirmar, você cria uma senha nova. O código vale por 10 minutos.",
  },
};

/** A tela do código que chega por e-mail, ao criar a conta e ao recuperar a senha. */
export function CodeScreen({ purpose }: { purpose: CodePurpose }) {
  const { back, title, text } = TEXTS[purpose];
  return (
    <AccessShell>
      <BackLink href={back} />
      <AccessIntro title={title}>{text}</AccessIntro>
      <Suspense>
        <CodeForm purpose={purpose} />
      </Suspense>
    </AccessShell>
  );
}
