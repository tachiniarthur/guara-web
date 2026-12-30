"use client";

import { useRouter } from "next/navigation";

import { RemovalDialog } from "@/components/ui/removal-dialog";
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
    <RemovalDialog
      title={`Remover ${position.name}`}
      confirmLabel="Remover"
      pendingLabel="Removendo…"
      isPending={remove.isPending}
      errorText={
        remove.error && getErrorMessage(remove.error, "Não deu para remover. Tente de novo.")
      }
      onConfirm={confirm}
      onClose={onClose}
    >
      A posição e as movimentações dela saem da carteira. Não dá para desfazer.
    </RemovalDialog>
  );
}
