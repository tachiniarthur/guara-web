"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { ConfirmDialog, DialogText } from "@/components/ui/confirm-dialog";
import { Note } from "@/components/ui/note";
import { getErrorMessage } from "@/lib/api";

import { useRemovePosition, type AssetPosition } from "../asset-screen";

export function RemovePositionDialog({
  position,
  onClose,
}: {
  position: AssetPosition;
  onClose: () => void;
}) {
  const router = useRouter();
  const remove = useRemovePosition(position.id);
  const confirm = () =>
    remove.mutate(undefined, { onSuccess: () => router.replace("/investimentos") });
  return (
    <ConfirmDialog
      title={`Remover ${position.name}`}
      onClose={onClose}
      centered
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            <span>Cancelar</span>
          </Button>
          <Button variant="danger" disabled={remove.isPending} onClick={confirm}>
            <span>{remove.isPending ? "Removendo…" : "Remover"}</span>
          </Button>
        </>
      }
    >
      <DialogText>
        A posição e as movimentações dela saem da carteira. Não dá para desfazer.
      </DialogText>
      {remove.error && (
        <Note icon="alert-triangle" tone="warning">
          {getErrorMessage(remove.error, "Não deu para remover. Tente de novo.")}
        </Note>
      )}
    </ConfirmDialog>
  );
}
