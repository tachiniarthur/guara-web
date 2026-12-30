import type { ReactNode } from "react";

import { Button } from "./button";
import { ConfirmDialog, DialogText } from "./confirm-dialog";
import { Note } from "./note";

/** Confirmação de excluir ou remover algo de vez; a falha aparece no próprio diálogo. */
export function RemovalDialog({
  title,
  confirmLabel,
  pendingLabel,
  isPending,
  errorText,
  onConfirm,
  onClose,
  children,
}: {
  title: string;
  /** O verbo do botão ("Excluir") e ele enquanto a API responde ("Excluindo…"). */
  confirmLabel: string;
  pendingLabel: string;
  isPending: boolean;
  errorText: string | null;
  onConfirm: () => void;
  onClose: () => void;
  /** O que se perde. */
  children: ReactNode;
}) {
  return (
    <ConfirmDialog
      title={title}
      onClose={onClose}
      centered
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            <span>Cancelar</span>
          </Button>
          <Button variant="danger" disabled={isPending} onClick={onConfirm}>
            <span>{isPending ? pendingLabel : confirmLabel}</span>
          </Button>
        </>
      }
    >
      <DialogText>{children}</DialogText>
      {errorText && (
        <Note icon="alert-triangle" tone="warning">
          {errorText}
        </Note>
      )}
    </ConfirmDialog>
  );
}
