import { Suspense } from "react";

import {
  NotificationsFromAddress,
  NotificationsScreen,
} from "@/features/notificacoes/components/notifications-screen";

export default function NotificacoesPage() {
  return (
    <Suspense fallback={<NotificationsScreen />}>
      <NotificationsFromAddress />
    </Suspense>
  );
}
