import { useState } from "react";

import { useUpdateMe } from "@/lib/account-api";
import { useSession } from "@/lib/session";

import { editsAfterSaving } from "./changed-fields";
import {
  isPhoneComplete,
  toAccountChanges,
  toProfileDataFields,
  validateProfileData,
  type ProfileDataErrors,
  type ProfileDataFields,
} from "./profile-data-input";
import type { ProfileAccount } from "./profile-screen";

type ProfileDataForm = {
  fields: ProfileDataFields;
  errors: ProfileDataErrors;
  setName: (name: string) => void;
  setPhone: (phone: string) => void;
  /** O celular passa a mostrar o erro mesmo incompleto. */
  leavePhone: () => void;
  canSave: boolean;
  isDirty: boolean;
  isSaving: boolean;
  saveError: Error | null;
  /** Momento da última gravação; muda a cada uma (mostra o aviso de novo). */
  savedAt: number | null;
  save: () => void;
  discard: () => void;
};

/**
 * O formulário "Seus dados": guarda só o que a pessoa mexeu por cima do que está salvo, então a
 * resposta nova da API já aparece nos campos sem apagar o que ela está digitando.
 */
export function useProfileData(account: ProfileAccount): ProfileDataForm {
  const { live } = useSession();
  const update = useUpdateMe();
  const [edits, setEdits] = useState<Partial<ProfileDataFields>>({});
  const [hasLeftPhone, setHasLeftPhone] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const saved = toProfileDataFields(account);
  const fields = { ...saved, ...edits };
  const errors = validateProfileData(fields, saved);
  const changes = toAccountChanges(fields, saved);
  const isDirty = Object.keys(changes).length > 0;

  return {
    fields,
    errors: {
      name: errors.name,
      phone: hasLeftPhone || isPhoneComplete(fields.phone) ? errors.phone : null,
    },
    setName: (name) => setEdits((current) => ({ ...current, name })),
    setPhone: (phone) => setEdits((current) => ({ ...current, phone })),
    leavePhone: () => setHasLeftPhone(true),
    canSave: isDirty && !errors.name && !errors.phone && !update.isPending,
    isDirty,
    isSaving: update.isPending,
    saveError: update.error,
    savedAt,
    save: () => {
      if (!live) return setSavedAt(Date.now());
      update.mutate(changes, {
        onSuccess: () => {
          setEdits((current) => editsAfterSaving(current, edits));
          setSavedAt(Date.now());
        },
      });
    },
    discard: () => {
      setEdits({});
      setHasLeftPhone(false);
      update.reset();
    },
  };
}
