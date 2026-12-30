"use client";

import { AccessIntro } from "@/components/layout/onboarding-shell";
import { BackButton, BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Field, FieldLabel, TextInput } from "@/components/ui/form";
import { CpfField, PhoneField } from "@/components/ui/masked-field";
import { WarningBlock } from "@/components/ui/warning-block";

import { NAME_MAX_LENGTH, type SignUpErrors, type SignUpFields } from "../sign-up-input";
import { useSignUp } from "../use-sign-up";
import { NewPasswordFields } from "./new-password-fields";

type FieldsProps = {
  fields: SignUpFields;
  errors: SignUpErrors;
  onChange: (field: keyof SignUpFields, value: string) => void;
};

/** Criar conta com e-mail: primeiro o e-mail e o CPF, depois (com os dois mantidos) o resto. */
export function SignUpForm() {
  const { step, fields, errors, failure, isSending, changeField, goBack, submit } = useSignUp();
  const isIdentity = step === "identity";
  return (
    <>
      {isIdentity ? <BackLink href="/boas-vindas" /> : <BackButton onClick={goBack} />}
      <AccessIntro title="Criar sua conta">
        {isIdentity
          ? "Comece pelo e-mail e o CPF. Se você já tiver conta, levamos você para entrar nela."
          : "Agora seu nome, o celular e a senha de acesso. Vamos confirmar o e-mail com um código de 6 dígitos."}
      </AccessIntro>
      <form className="m-0 flex flex-col gap-3.5" onSubmit={submit} noValidate>
        {failure && <WarningBlock icon="alert-triangle">{failure}</WarningBlock>}
        <IdentityFields fields={fields} errors={errors} onChange={changeField} />
        {!isIdentity && <DetailFields fields={fields} errors={errors} onChange={changeField} />}
        <Button type="submit" variant="primary" size="xl" block disabled={isSending}>
          <span>{submitLabel(isIdentity, isSending)}</span>
        </Button>
        {!isIdentity && (
          <p className="m-0 text-13 leading-[1.55] text-caption">
            Depois de criar, enviamos um código de 6 dígitos para confirmar o seu e-mail.
          </p>
        )}
      </form>
    </>
  );
}

function submitLabel(isIdentity: boolean, isSending: boolean): string {
  if (isIdentity) return isSending ? "Conferindo…" : "Continuar";
  return isSending ? "Criando…" : "Criar conta";
}

function IdentityFields({ fields, errors, onChange }: FieldsProps) {
  return (
    <>
      <Field>
        <FieldLabel htmlFor="email">E-mail</FieldLabel>
        <TextInput
          id="email"
          type="email"
          autoComplete="email"
          placeholder="voce@exemplo.com"
          value={fields.email}
          onChange={(event) => onChange("email", event.target.value)}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "email-erro" : undefined}
          className={errors.email ? "border-urucum" : undefined}
        />
        {errors.email && <FieldError id="email-erro">{errors.email}</FieldError>}
      </Field>
      <CpfField
        id="cpf"
        label="CPF"
        value={fields.cpf}
        onValueChange={(value) => onChange("cpf", value)}
        error={errors.cpf}
        hint="Usado para identificar você. Guardamos criptografado."
      />
    </>
  );
}

function DetailFields({ fields, errors, onChange }: FieldsProps) {
  return (
    <>
      <Field>
        <FieldLabel htmlFor="nome">Nome</FieldLabel>
        <TextInput
          id="nome"
          autoComplete="name"
          placeholder="Como quer ser chamado"
          value={fields.name}
          maxLength={NAME_MAX_LENGTH}
          autoFocus
          onChange={(event) => onChange("name", event.target.value)}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "nome-erro" : undefined}
          className={errors.name ? "border-urucum" : undefined}
        />
        {errors.name && <FieldError id="nome-erro">{errors.name}</FieldError>}
      </Field>
      <PhoneField
        id="celular"
        label="Celular"
        value={fields.phone}
        onValueChange={(value) => onChange("phone", value)}
        error={errors.phone}
        hint="Com DDD. Usado para avisos importantes da sua conta."
      />
      <NewPasswordFields label="Senha" fields={fields} errors={errors} onChange={onChange} />
    </>
  );
}
