"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useCurrentUser } from "@/hooks/use-current-user";
import { cn } from "@/lib/utils";

const COLORS = [
  { name: "amarelo", value: "#F2C230" },
  { name: "verde", value: "#6CC08E" },
  { name: "azul", value: "#6DB3EC" },
  { name: "urucum", value: "#FF6A50" },
  { name: "areia", value: "#F2EFE6" },
] as const;

/**
 * Iniciais (88px) com "Escolher foto" e a cor do círculo. Só no protótipo: a API ainda não recebe
 * a foto nem guarda a cor (docs/contexto/08-funcionalidades-futuras.md).
 */
export function AvatarFields() {
  const { initials } = useCurrentUser();
  const [color, setColor] = useState<string>(COLORS[0].value);

  return (
    <div className="flex flex-col gap-5 @tab:flex-row @tab:items-start @tab:gap-10">
      <div className="flex items-center gap-4">
        <div
          aria-hidden="true"
          className="flex size-22 shrink-0 items-center justify-center rounded-full font-display text-32 font-extrabold text-canvas"
          style={{ background: color }}
        >
          {initials}
        </div>
        <div className="flex flex-col gap-2">
          <Button variant="secondary" size="sm">
            <Icon name="camera" size={18} />
            <span>Escolher foto</span>
          </Button>
          <span className="text-13 text-caption">Sem foto, mostramos suas iniciais</span>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <span className="text-14 font-bold">Cor das iniciais</span>
        <div role="group" aria-label="Cor das iniciais" className="flex gap-2.5">
          {COLORS.map((option) => (
            <button
              key={option.name}
              type="button"
              aria-label={`Cor ${option.name}`}
              aria-pressed={color === option.value}
              onClick={() => setColor(option.value)}
              className={cn(
                "size-9 rounded-full",
                color === option.value ? "border-3 border-sand" : "border border-line-strong",
              )}
              style={{ background: option.value }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
