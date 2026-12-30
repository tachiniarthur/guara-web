import { Suspense } from "react";

import { SettingsFromAddress, SettingsScreen } from "@/features/perfil/components/settings-screen";

/** Configurações da conta e deste aparelho. */
export default function ConfiguracoesPage() {
  return (
    <Suspense fallback={<SettingsScreen />}>
      <SettingsFromAddress />
    </Suspense>
  );
}
