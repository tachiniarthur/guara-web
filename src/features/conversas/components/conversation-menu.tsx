"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Icon, type IconName } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Presence } from "@/components/ui/presence";
import { useDismiss } from "@/hooks/use-dismiss";
import { cn } from "@/lib/utils";

import { DeleteConversationDialog } from "./delete-conversation-dialog";
import { RenameConversationDialog } from "./rename-conversation-dialog";

function MenuItem({
  icon,
  label,
  detail,
  isDanger = false,
  onClick,
}: {
  icon: IconName;
  label: string;
  detail: string;
  isDanger?: boolean;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "flex min-h-[3.8125rem] w-full items-center gap-3.5 border-x-0 border-t-0 border-b border-line bg-transparent px-1.5 py-1 text-left",
          isDanger ? "text-urucum" : "text-sand",
        )}
      >
        <span className={isDanger ? "text-urucum" : "text-mist"}>
          <Icon name={icon} />
        </span>
        <span className="flex grow flex-col leading-[1.35]">
          <span className="text-16 font-semibold">{label}</span>
          <span className="text-13 text-caption">{detail}</span>
        </span>
      </button>
    </li>
  );
}

/**
 * "Mais opções da conversa": folha no celular, menu suspenso no tablet e no desktop. Renomear abre
 * um campo; apagar pede confirmação e, depois de apagada, chama `onDeleted`.
 */
export function ConversationMenu({
  conversationId,
  title,
  onDeleted,
}: {
  conversationId: string;
  title: string;
  onDeleted: () => void;
}) {
  const [openPart, setOpenPart] = useState<"menu" | "rename" | "delete" | null>(null);
  const buttonRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const close = () => setOpenPart(null);
  const isMenuOpen = openPart === "menu";
  useDismiss({ isOpen: isMenuOpen, refs: [buttonRef, panelRef], onDismiss: close });

  return (
    <>
      <span ref={buttonRef} className="contents">
        <IconButton
          icon="more"
          label="Mais opções da conversa"
          variant="ghost"
          aria-expanded={isMenuOpen}
          onClick={() => setOpenPart(isMenuOpen ? null : "menu")}
        />
      </span>
      <Presence show={isMenuOpen}>
        {isMenuOpen && (
          <div className="fixed inset-0 z-50">
            <div
              aria-hidden="true"
              data-motion="backdrop"
              className="absolute inset-0 bg-[rgba(5,9,7,0.72)] md:bg-[rgba(5,9,7,0.45)]"
            />
            <div
              ref={panelRef}
              role="group"
              aria-label={`Opções de ${title}`}
              // Folha de baixo no celular; menu que cresce do botão (canto de cima à direita) no tablet.
              data-motion="sheet-menu"
              className="absolute inset-x-0 bottom-0 flex origin-top-right flex-col gap-3.5 rounded-t-[1.75rem] border-t border-line-strong bg-card px-4 pb-7 text-sand md:inset-x-auto md:top-16 md:right-5 md:bottom-auto md:w-[20.375rem] md:gap-0 md:rounded-[1.25rem] md:border md:px-3 md:py-2 md:shadow-[0_16px_48px_rgba(0,0,0,.5)] lg:top-[4.75rem] lg:right-8 lg:w-[23.125rem] lg:px-3.5"
            >
              <div className="flex justify-center pt-2.5 pb-0.5 md:hidden">
                <span aria-hidden="true" className="h-1 w-10 rounded-[2px] bg-line-strong" />
              </div>
              <h2 className="m-0 font-display text-20 font-bold md:hidden">{title}</h2>
              <ul className="m-0 list-none p-0">
                <MenuItem
                  icon="edit"
                  label="Renomear conversa"
                  detail={`Agora: ${title}`}
                  onClick={() => setOpenPart("rename")}
                />
                <MenuItem
                  icon="trash"
                  label="Apagar conversa"
                  detail="Não dá para desfazer"
                  isDanger
                  onClick={() => setOpenPart("delete")}
                />
              </ul>
              <Button variant="secondary" size="lg" block className="md:hidden" onClick={close}>
                <span>Cancelar</span>
              </Button>
            </div>
          </div>
        )}
      </Presence>
      <Presence show={openPart === "rename"}>
        {openPart === "rename" && (
          <RenameConversationDialog conversationId={conversationId} title={title} onClose={close} />
        )}
      </Presence>
      <Presence show={openPart === "delete"}>
        {openPart === "delete" && (
          <DeleteConversationDialog
            conversationId={conversationId}
            title={title}
            onClose={close}
            onDeleted={onDeleted}
          />
        )}
      </Presence>
    </>
  );
}
