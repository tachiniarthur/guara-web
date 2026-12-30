"use client";

import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";

import { Icon, type IconName } from "@/components/ui/icon";
import { Presence } from "@/components/ui/presence";
import { inlineLinkClass } from "@/components/ui/text-link";
import { useDismiss } from "@/hooks/use-dismiss";
import { getErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import Link from "next/link";

import { PROTOTYPE_EXPORT_FORMATS } from "../prototype-export";
import {
  EXPORT_REQUEST_ERROR,
  REPORT_EXPORT_FORMATS,
  useRequestReportExport,
} from "../report-export";
import type { ExportPeriod } from "../report-export";

/** "Exportar" com os formatos do arquivo do período aberto, gerado pela API. */
export function ExportMenu({ period }: { period: ExportPeriod }) {
  const router = useRouter();
  const pathname = usePathname();
  const request = useRequestReportExport();
  if (!period.canExport) {
    return (
      <ExportPopover>
        {() => (
          <p className="m-0 px-3 py-2 text-13 leading-normal text-mist">
            Exportar em PDF e CSV faz parte de outro plano.{" "}
            <Link href="/perfil/planos" className={inlineLinkClass}>
              Ver planos
            </Link>
          </p>
        )}
      </ExportPopover>
    );
  }
  return (
    <ExportPopover>
      {(close) => (
        <>
          {REPORT_EXPORT_FORMATS.map((format, index) => (
            <FormatItem
              key={format.id}
              {...format}
              label={
                request.isPending && request.variables.format === format.id
                  ? "Pedindo o arquivo…"
                  : format.label
              }
              isFirst={index === 0}
              isDisabled={request.isPending || !period.range}
              onSelect={() => {
                if (!period.range) return;
                request.mutate(
                  { format: format.id, range: period.range },
                  {
                    onSuccess: ({ id }) => {
                      close();
                      router.replace(`${pathname}?exportado=${id}`, { scroll: false });
                    },
                  },
                );
              }}
            />
          ))}
          {request.error && (
            <p role="alert" className="m-0 px-3 pt-1 text-12 leading-normal text-urucum">
              {getErrorMessage(request.error, EXPORT_REQUEST_ERROR)}
            </p>
          )}
          <PopoverNote>
            O CSV usa o período atual: <strong className="text-sand">{period.label}</strong>. Quando
            ficar pronto, o aviso chega nas notificações.
          </PopoverNote>
        </>
      )}
    </ExportPopover>
  );
}

/** O menu do protótipo: PDF, Excel e CSV de exemplo. */
export function PrototypeExportMenu() {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <ExportPopover>
      {(close) => (
        <>
          {PROTOTYPE_EXPORT_FORMATS.map((format, index) => (
            <FormatItem
              key={format.id}
              {...format}
              isFirst={index === 0}
              onSelect={() => {
                close();
                router.replace(`${pathname}?exportado`, { scroll: false });
              }}
            />
          ))}
          <PopoverNote>
            Usa o período e os filtros atuais:{" "}
            <strong className="text-sand">Este mês · Todos os bancos</strong>. O arquivo também
            chega no seu e-mail.
          </PopoverNote>
        </>
      )}
    </ExportPopover>
  );
}

/** O botão "Exportar" e o menu que abre dele. */
function ExportPopover({ children }: { children: (close: () => void) => ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = () => setIsOpen(false);
  useDismiss({ isOpen, refs: [ref], onDismiss: close });

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((value) => !value)}
        className="flex h-11 w-full pressable items-center justify-center gap-2 rounded-full border border-line-strong bg-card px-4 text-14 font-bold whitespace-nowrap hover:bg-shade @tab:w-auto"
      >
        <Icon name="download" size={18} />
        Exportar
        <Icon
          name="chevron-down"
          size={16}
          className={cn(
            "transition-transform duration-(--duration-popover) ease-out-soft",
            isOpen && "rotate-180",
          )}
        />
      </button>
      <Presence show={isOpen}>
        {isOpen && (
          <div
            role="menu"
            aria-label="Exportar relatório"
            data-motion="menu"
            className="absolute top-[3.25rem] right-0 z-5 flex w-[21.75rem] origin-top-right flex-col gap-0.5 rounded-bubble border border-line-strong bg-field p-2 shadow-[0_1px_2px_rgba(0,0,0,.4),0_8px_24px_rgba(0,0,0,.25)]"
          >
            {children(close)}
          </div>
        )}
      </Presence>
    </div>
  );
}

function FormatItem({
  icon,
  label,
  detail,
  isFirst,
  isDisabled,
  onSelect,
}: {
  icon: IconName;
  label: string;
  detail: string;
  /** Recebe o foco ao abrir o menu. */
  isFirst: boolean;
  isDisabled?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      autoFocus={isFirst}
      disabled={isDisabled}
      onClick={onSelect}
      className="flex min-h-14 w-full items-center gap-3 rounded-full border-none bg-transparent px-3 py-2 text-left text-sand hover:bg-shade focus-visible:bg-shade"
    >
      <span className="flex size-[2.375rem] shrink-0 items-center justify-center rounded-[0.625rem] border border-line bg-canvas">
        <Icon name={icon} size={18} />
      </span>
      <span className="flex flex-col leading-[1.35]">
        <strong className="text-14">{label}</strong>
        <span className="text-12 text-caption">{detail}</span>
      </span>
    </button>
  );
}

function PopoverNote({ children }: { children: ReactNode }) {
  return (
    <p className="m-0 mt-1 border-t border-line px-3 pt-2.5 pb-1 text-12 leading-normal text-mist">
      {children}
    </p>
  );
}
