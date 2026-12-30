import { Presence } from "@/components/ui/presence";

import type { AssetPosition } from "../asset-screen";
import { EditPositionDialog } from "./edit-position-dialog";
import { MovementDialog } from "./movement-dialog";
import { RemovePositionDialog } from "./remove-position-dialog";

export type AssetDialog = "edit" | "movement" | "remove" | null;

/** Os diálogos da página do ativo, um por vez. */
export function AssetDialogs({
  position,
  open,
  onClose,
}: {
  position: AssetPosition;
  open: AssetDialog;
  onClose: () => void;
}) {
  return (
    <Presence show={open !== null}>
      {open === "edit" && <EditPositionDialog position={position} onClose={onClose} />}
      {open === "movement" && <MovementDialog position={position} onClose={onClose} />}
      {open === "remove" && <RemovePositionDialog position={position} onClose={onClose} />}
    </Presence>
  );
}
