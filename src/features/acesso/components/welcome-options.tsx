import { ButtonLink } from "@/components/ui/button";

import { SocialButtons } from "./social-buttons";

/** Boas-vindas: criar a conta ou entrar (os dados vêm na tela seguinte), ou Google e Apple. */
export function WelcomeOptions() {
  return (
    <>
      <div className="flex flex-col gap-2.5">
        <ButtonLink href="/boas-vindas/criar" variant="primary" size="xl" block>
          <span>Criar conta</span>
        </ButtonLink>
        <ButtonLink href="/entrar" variant="outline" size="xl" block>
          <span>Entrar</span>
        </ButtonLink>
      </div>
      <div className="flex items-center gap-3 text-13 text-caption">
        <span className="h-px flex-1 bg-line" />
        ou
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="flex flex-col gap-2.5">
        <SocialButtons prototypeHref="/onboarding/plano" />
      </div>
    </>
  );
}
