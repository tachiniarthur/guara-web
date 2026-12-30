"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { StatusToast } from "@/components/states/status-toast";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { TextInput } from "@/components/ui/form";
import { LabeledField } from "@/components/ui/form-sections";
import { Icon, type IconName } from "@/components/ui/icon";
import { PhoneField } from "@/components/ui/masked-field";
import { useCurrentUser } from "@/hooks/use-current-user";
import { getErrorMessage } from "@/lib/api";
import { useSession } from "@/lib/session";

import { NAME_MAX_LENGTH } from "../profile-data-input";
import type { ProfileAccount } from "../profile-screen";
import { useProfileData } from "../use-profile-data";
import { AvatarFields } from "./avatar-fields";

/** "Seus dados" em Meu perfil: nome e celular editáveis; e-mail e CPF, só para conferir. */
export function ProfileDataForm({ account }: { account: ProfileAccount }) {
  const { live } = useSession();
  const { email } = useCurrentUser();
  const form = useProfileData(account);

  return (
    <div className="flex flex-col gap-5">
      {!live && <AvatarFields />}
      <div className="grid grid-cols-1 items-start gap-4 @tab:grid-cols-2 @tab:gap-x-5">
        <LabeledField
          id="perfil-nome"
          label="Nome"
          hint={form.errors.name ? undefined : "Como o Guará vai chamar você"}
        >
          <TextInput
            id="perfil-nome"
            value={form.fields.name}
            maxLength={NAME_MAX_LENGTH}
            onChange={(event) => form.setName(event.target.value)}
            aria-invalid={form.errors.name ? true : undefined}
            aria-describedby={form.errors.name ? "perfil-nome-erro" : undefined}
          />
          {form.errors.name && <FieldError id="perfil-nome-erro">{form.errors.name}</FieldError>}
        </LabeledField>
        <PhoneField
          id="perfil-celular"
          label="Celular"
          value={form.fields.phone}
          onValueChange={form.setPhone}
          onBlur={form.leavePhone}
          error={form.errors.phone}
          hint="Com DDD. Usado para avisos importantes da sua conta."
        />
        <ReadOnlyField id="perfil-email" label="E-mail" icon="mail" value={email}>
          {/* A troca de e-mail ainda é só do protótipo. */}
          {!live && (
            <Link
              href="/perfil/editar/email"
              className="flex min-h-6 items-center gap-1 self-start text-14 font-bold text-sand underline underline-offset-3"
            >
              Trocar e-mail
              <Icon name="chevron-right" size={16} />
            </Link>
          )}
        </ReadOnlyField>
        {account.cpfMasked && (
          <ReadOnlyField
            id="perfil-cpf"
            label="CPF"
            icon="lock"
            value={account.cpfMasked}
            hint="Não dá para trocar o CPF depois de informado."
          />
        )}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2.5">
        {form.saveError && (
          <p role="alert" className="m-0 mr-auto text-14 text-urucum">
            {getErrorMessage(
              form.saveError,
              "Não deu para salvar agora. Tente de novo em instantes.",
            )}
          </p>
        )}
        <Button
          variant="ghost"
          className="text-15"
          disabled={!form.isDirty || form.isSaving}
          onClick={form.discard}
        >
          <span>Descartar</span>
        </Button>
        <Button variant="primary" className="text-15" disabled={!form.canSave} onClick={form.save}>
          <Icon name="check" size={18} />
          <span>{form.isSaving ? "Salvando…" : "Salvar alterações"}</span>
        </Button>
      </div>
      {form.savedAt !== null && (
        <StatusToast
          key={form.savedAt}
          tone="neutral"
          icon="check"
          title="Dados salvos"
          position="bottom"
        >
          Seu nome e celular foram atualizados.
        </StatusToast>
      )}
    </div>
  );
}

function ReadOnlyField({
  id,
  label,
  icon,
  value,
  hint,
  children,
}: {
  id: string;
  label: string;
  icon: IconName;
  value: string;
  hint?: string;
  children?: ReactNode;
}) {
  return (
    <LabeledField id={id} label={label} hint={hint}>
      <div className="relative">
        <span className="pointer-events-none absolute top-[0.9375rem] left-3.5 text-caption">
          <Icon name={icon} />
        </span>
        <TextInput id={id} value={value} readOnly className="pl-11" />
      </div>
      {children}
    </LabeledField>
  );
}
