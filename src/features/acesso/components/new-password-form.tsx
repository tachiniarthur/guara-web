"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { WarningBlock } from "@/components/ui/warning-block";
import { useSession } from "@/lib/session";
import { useAuthFlow } from "@/stores/auth-flow";

import { useNewPassword } from "../use-new-password";
import { NewPasswordFields } from "./new-password-fields";

/**
 * Senha nova (depois do código do "Esqueci minha senha"): salva e abre o app. Sem o código
 * confirmado, volta para o início.
 */
export function NewPasswordForm() {
  const router = useRouter();
  const { live, refresh } = useSession();
  const isPending = useAuthFlow((state) => state.passwordPending);
  const clearFlow = useAuthFlow((state) => state.clear);
  const [isDone, setIsDone] = useState(false);
  const { fields, errors, failure, isSaving, changeField, submit } = useNewPassword(async () => {
    if (live) await refresh();
    router.replace("/");
    // Só depois de reler a sessão: sem a senha pendente, o porteiro já pode abrir o app.
    setIsDone(true);
    clearFlow();
  });

  // Sem o código confirmado (link antigo, outra aba): volta para pedir um.
  useEffect(() => {
    if (live && !isPending && !isDone) router.replace("/entrar");
  }, [live, isPending, isDone, router]);

  return (
    <form className="m-0 flex flex-col gap-3.5" onSubmit={submit} noValidate>
      {failure && <WarningBlock icon="alert-triangle">{failure}</WarningBlock>}
      <NewPasswordFields fields={fields} errors={errors} onChange={changeField} />
      <Button type="submit" variant="primary" size="xl" block disabled={isSaving}>
        <span>{isSaving ? "Salvando…" : "Salvar e entrar"}</span>
      </Button>
      <p className="m-0 text-13 leading-[1.55] text-caption">
        Você continua podendo entrar com Google ou Apple, se usava.
      </p>
    </form>
  );
}
