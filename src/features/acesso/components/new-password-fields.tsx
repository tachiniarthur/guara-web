import { PasswordField } from "@/components/ui/password-field";
import { PASSWORD_MAX_LENGTH } from "@/lib/password";

import type { NewPasswordErrors, NewPasswordFields as Fields } from "../new-password-input";

/** A senha nova, com as regras marcadas enquanto a pessoa digita, e a confirmação. */
export function NewPasswordFields({
  label = "Senha nova",
  fields,
  errors,
  onChange,
}: {
  label?: string;
  fields: Fields;
  errors: NewPasswordErrors;
  onChange: (field: keyof Fields, value: string) => void;
}) {
  return (
    <>
      <PasswordField
        id="senha"
        label={label}
        mode="new"
        value={fields.password}
        maxLength={PASSWORD_MAX_LENGTH}
        placeholder="Pelo menos 8 caracteres"
        onChange={(event) => onChange("password", event.target.value)}
        error={errors.password}
        rules
      />
      <PasswordField
        id="senha-confirmacao"
        label="Confirmar senha"
        mode="new"
        value={fields.confirmation}
        matches={fields.password}
        maxLength={PASSWORD_MAX_LENGTH}
        onChange={(event) => onChange("confirmation", event.target.value)}
        error={errors.confirmation}
      />
    </>
  );
}
