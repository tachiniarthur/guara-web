"use client";

import { lazy, Suspense, useState } from "react";

import { importEditingBar } from "../load-editor";
import type { BlockDef } from "../model";
import type { ScreenLayout } from "../use-screen-layout";

const EditingBar = lazy(importEditingBar);

export type LayoutEditBarProps = {
  layout: ScreenLayout;
  defs: readonly BlockDef[];
  className?: string;
};

/** A barra do modo de edição. Depois da primeira edição, segue montada para animar a saída. */
export function LayoutEditBar(props: LayoutEditBarProps) {
  const [hasEdited, setHasEdited] = useState(props.layout.editing);
  if (props.layout.editing && !hasEdited) setHasEdited(true);
  if (!hasEdited) return null;
  return (
    <Suspense>
      <EditingBar {...props} />
    </Suspense>
  );
}
