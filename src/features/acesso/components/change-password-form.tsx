"use client";

import { useRouter } from "next/navigation";

import { Button, ButtonLink } from "@/components/ui/button";
import { Note } from "@/components/ui/note";

import { useNewPassword } from "../use-new-password";
import { NewPasswordFields } from "./new-password-fields";

const SETTINGS_PATH = "/configuracoes";

/**
 * "Senha de acesso": cria a senha de quem entrou com Google ou Apple, ou troca a atual. Com ela, a
 * pessoa também entra com o e-mail ou o CPF.
 */
export function ChangePasswordForm() {
  const router = useRouter();
  const { fields, errors, failure, isSaving, changeField, submit } = useNewPassword(() =>
    router.push(SETTINGS_PATH),
  );

  return (
    <form className="m-0 flex flex-col gap-5" onSubmit={submit} noValidate>
      {failure && (
        <Note icon="alert-triangle" tone="warning">
          {failure}
        </Note>
      )}
      <NewPasswordFields fields={fields} errors={errors} onChange={changeField} />
      <Note icon="info" tone="info">
        Quem entrou com Google ou Apple pode criar uma senha aqui e passar a entrar também com
        e-mail ou CPF. Quem já tem senha troca por esta.
      </Note>
      <div className="flex flex-wrap justify-end gap-2.5">
        <ButtonLink href={SETTINGS_PATH} variant="secondary" size="md">
          <span>Cancelar</span>
        </ButtonLink>
        <Button type="submit" variant="primary" size="md" disabled={isSaving}>
          <span>{isSaving ? "Salvando…" : "Salvar senha"}</span>
        </Button>
      </div>
    </form>
  );
}
