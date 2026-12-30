"use client";

import { Button } from "@/components/ui/button";
import { ConfirmDialog, DialogText } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { getErrorMessage } from "@/lib/api";
import { guara } from "@/lib/guara";

import { useDeleteConversation } from "../api";

export function DeleteConversationDialog({
  conversationId,
  title,
  onClose,
  onDeleted,
}: {
  conversationId: string;
  title: string;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const remove = useDeleteConversation();
  return (
    <ConfirmDialog
      title="Apagar esta conversa?"
      onClose={onClose}
      centered
      className="md:w-[28.75rem] lg:w-[32.5rem]"
      actions={
        <>
          <Button variant="ghost" className="text-15" onClick={onClose}>
            <span>Cancelar</span>
          </Button>
          <Button
            variant="danger"
            className="text-15"
            disabled={remove.isPending}
            onClick={() => remove.mutate(conversationId, { onSuccess: onDeleted })}
          >
            <Icon name="trash" size={18} />
            <span>{remove.isPending ? "Apagando…" : "Apagar"}</span>
          </Button>
        </>
      }
    >
      <DialogText>
        {`A conversa “${title}” e as respostas do ${guara.name} somem do histórico. Seus dados de gastos, metas e investimentos não são apagados.`}
      </DialogText>
      {remove.isError && (
        <DialogText>
          {getErrorMessage(remove.error, "Não deu para apagar. Tente de novo.")}
        </DialogText>
      )}
    </ConfirmDialog>
  );
}
