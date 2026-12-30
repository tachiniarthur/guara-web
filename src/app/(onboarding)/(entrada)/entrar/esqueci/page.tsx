import { AccessIntro, AccessShell } from "@/components/layout/onboarding-shell";
import { BackLink } from "@/components/ui/back-link";
import { ForgotPasswordForm } from "@/features/acesso/components/forgot-password-form";

export default function EsqueciSenhaPage() {
  return (
    <AccessShell>
      <BackLink href="/entrar/email" />
      <AccessIntro title="Esqueci minha senha">
        Digite o e-mail da sua conta. Enviamos um código de 6 dígitos e, depois, você cria uma senha
        nova.
      </AccessIntro>
      <ForgotPasswordForm />
    </AccessShell>
  );
}
