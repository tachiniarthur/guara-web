import { SessionGate } from "@/features/acesso/components/session-gate";

import { AppShell } from "./shell/app-shell";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <SessionGate area="app">
      <AppShell>{children}</AppShell>
    </SessionGate>
  );
}
