import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { apiRequest } from "@/lib/api";
import { zOnboardingDtoOutput } from "@/lib/api-contract/zod.gen";
import { invalidateApi } from "@/lib/api-query";
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  useNotificationSettings,
  useUpdateNotificationSettings,
  type NotificationSettings,
} from "@/lib/notification-settings";
import { useSession } from "@/lib/session";

type NoticeChannels = Pick<NotificationSettings, "pushEnabled" | "emailEnabled">;

/** Por onde a pessoa quer ser avisada; `finish` grava, conclui a etapa e abre o painel. */
export function useNoticeChannels() {
  const router = useRouter();
  const client = useQueryClient();
  const { live } = useSession();
  const saved = useNotificationSettings({ enabled: live }).data ?? DEFAULT_NOTIFICATION_SETTINGS;
  const update = useUpdateNotificationSettings();
  const [edits, setEdits] = useState<Partial<NoticeChannels>>({});
  const channels: NoticeChannels = {
    pushEnabled: edits.pushEnabled ?? saved.pushEnabled,
    emailEnabled: edits.emailEnabled ?? saved.emailEnabled,
  };

  const finishing = useMutation({
    mutationFn: async () => {
      if (!live) return;
      await update.mutateAsync(channels);
      await apiRequest("/v1/onboarding/steps/notification_channels", zOnboardingDtoOutput, {
        method: "PATCH",
        body: { status: "completed" },
      });
      void invalidateApi(client, "/v1/onboarding");
    },
    onSuccess: () => router.push("/"),
  });

  return {
    channels,
    setChannels: (changes: Partial<NoticeChannels>) =>
      setEdits((current) => ({ ...current, ...changes })),
    finish: () => finishing.mutate(),
    isFinishing: finishing.isPending || finishing.isSuccess,
    error: finishing.error,
  };
}
