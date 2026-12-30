"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog, DialogText } from "@/components/ui/confirm-dialog";
import { Field, FieldLabel, TextInput } from "@/components/ui/form";
import { getErrorMessage } from "@/lib/api";

import { useRenameConversation } from "../api";

/** O mesmo teto da API. */
const TITLE_MAX_LENGTH = 80;

export function RenameConversationDialog({
  conversationId,
  title,
  onClose,
}: {
  conversationId: string;
  title: string;
  onClose: () => void;
}) {
  const [name, setName] = useState(title);
  const rename = useRenameConversation();
  const newTitle = name.trim();
  return (
    <ConfirmDialog
      title="Renomear conversa"
      onClose={onClose}
      centered
      className="md:w-[28.75rem] lg:w-[32.5rem]"
      actions={
        <>
          <Button variant="ghost" className="text-15" onClick={onClose}>
            <span>Cancelar</span>
          </Button>
          <Button
            variant="primary"
            className="text-15"
            disabled={!newTitle || rename.isPending}
            onClick={() =>
              rename.mutate({ id: conversationId, title: newTitle }, { onSuccess: onClose })
            }
          >
            <span>{rename.isPending ? "Salvando…" : "Salvar"}</span>
          </Button>
        </>
      }
    >
      <Field>
        <FieldLabel htmlFor="renomear-conversa">Nome da conversa</FieldLabel>
        <TextInput
          id="renomear-conversa"
          value={name}
          maxLength={TITLE_MAX_LENGTH}
          onChange={(event) => setName(event.target.value)}
        />
      </Field>
      {rename.isError && <DialogText>{getErrorMessage(rename.error)}</DialogText>}
    </ConfirmDialog>
  );
}
