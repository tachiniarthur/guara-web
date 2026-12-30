"use client";

import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { WarningBlock } from "@/components/ui/warning-block";

import { useSignInHint } from "../sign-in-hint";
import { CreateAccountLink } from "./create-account-link";
import { SocialButtons } from "./social-buttons";

/**
 * "Entrar" (escolha): Google, Apple ou "Entrar com e-mail ou CPF", que abre os campos na tela
 * seguinte. Quem veio do "Criar conta" com uma conta só do Google ou da Apple vê o aviso aqui.
 */
export function SignInOptions() {
  const hint = useSignInHint();
  return (
    <>
      {hint && <WarningBlock icon="user">{hint.notice}</WarningBlock>}
      <div className="flex flex-col gap-2.5">
        <SocialButtons />
        <ButtonLink href="/entrar/email" variant="secondary" size="xl" block>
          <Icon name="mail" size={20} />
          <span>Entrar com e-mail ou CPF</span>
        </ButtonLink>
      </div>
      <CreateAccountLink />
    </>
  );
}
