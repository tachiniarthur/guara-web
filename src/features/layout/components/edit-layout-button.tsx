import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

import { preloadLayoutEditor } from "../load-editor";
import type { ScreenLayout } from "../use-screen-layout";

/** "Editar layout": abre o modo de edição da tela (some enquanto ele está aberto). */
export function EditLayoutButton({
  layout,
  className,
  compact = false,
}: {
  layout: ScreenLayout;
  className?: string;
  /** Só o ícone (cabeçalho do celular). */
  compact?: boolean;
}) {
  if (layout.editing) return null;
  return (
    <Button
      variant="outline"
      size="md"
      onClick={layout.startEditing}
      onPointerEnter={preloadLayoutEditor}
      onFocus={preloadLayoutEditor}
      aria-label={compact ? "Editar layout" : undefined}
      className={cn(compact && "size-11 px-0", className)}
    >
      <Icon name="grid" size={18} />
      {!compact && <span>Editar layout</span>}
    </Button>
  );
}
