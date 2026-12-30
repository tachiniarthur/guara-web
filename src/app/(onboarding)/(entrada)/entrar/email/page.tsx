import { Suspense } from "react";

import { AccessIntro, AccessShell } from "@/components/layout/onboarding-shell";
import { BackLink } from "@/components/ui/back-link";
import { LoginForm } from "@/features/acesso/components/login-form";

export default function EntrarComEmailPage() {
  return (
    <AccessShell>
      <BackLink href="/entrar" />
      <AccessIntro title="Entrar com e-mail ou CPF">
        Use o e-mail ou o CPF e a senha da sua conta.
      </AccessIntro>
      <Suspense>
        <LoginForm />
      </Suspense>
    </AccessShell>
  );
}
