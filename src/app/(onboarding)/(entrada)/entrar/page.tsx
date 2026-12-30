import { AccessIntro, AccessShell } from "@/components/layout/onboarding-shell";
import { BackLink } from "@/components/ui/back-link";
import { SignInOptions } from "@/features/acesso/components/sign-in-options";

export default function EntrarPage() {
  return (
    <AccessShell>
      <BackLink href="/boas-vindas" />
      <AccessIntro title="Entrar no Guará">
        Use a mesma forma de entrada de quando criou a conta.
      </AccessIntro>
      <SignInOptions />
    </AccessShell>
  );
}
