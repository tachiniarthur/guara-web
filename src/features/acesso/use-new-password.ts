"use client";

import { useState, type FormEvent } from "react";

import { useSession } from "@/lib/session";

import { updatePassword } from "./auth";
import { authErrorCode, authErrorMessage } from "./auth-errors";
import {
  newPasswordErrors,
  type NewPasswordErrors,
  type NewPasswordFields,
} from "./new-password-input";

type NewPasswordForm = {
  fields: NewPasswordFields;
  errors: NewPasswordErrors;
  /** O que impediu de salvar, quando não é culpa da senha escolhida. */
  failure: string | null;
  isSaving: boolean;
  changeField: (field: keyof NewPasswordFields, value: string) => void;
  submit: (event: FormEvent) => Promise<void>;
};

/** Escolher uma senha nova: confere as regras, salva e segue com `onSaved`. No protótipo, só segue. */
export function useNewPassword(onSaved: () => void | Promise<void>): NewPasswordForm {
  const { live } = useSession();
  const [fields, setFields] = useState<NewPasswordFields>({ password: "", confirmation: "" });
  const [errors, setErrors] = useState<NewPasswordErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function changeField(field: keyof NewPasswordFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors({});
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found = newPasswordErrors(fields);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setIsSaving(true);
    setFailure(null);
    try {
      if (live) await updatePassword(fields.password);
      await onSaved();
    } catch (error) {
      const code = authErrorCode(error);
      const message = authErrorMessage(code);
      if (code === "weak_password" || code === "same_password") setErrors({ password: message });
      else setFailure(message);
    } finally {
      setIsSaving(false);
    }
  }

  return { fields, errors, failure, isSaving, changeField, submit };
}
