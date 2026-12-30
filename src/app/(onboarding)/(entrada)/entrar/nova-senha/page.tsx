import { AccessIntro, AccessShell } from "@/components/layout/onboarding-shell";
import { NewPasswordForm } from "@/features/acesso/components/new-password-form";

export default function NovaSenhaPage() {
  return (
    <AccessShell>
      <AccessIntro title="Crie uma senha nova">
        Pronto, o e-mail foi confirmado. Escolha a senha que vai usar para entrar.
      </AccessIntro>
      <NewPasswordForm />
    </AccessShell>
  );
}
