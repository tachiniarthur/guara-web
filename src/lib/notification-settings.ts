import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  NotificationSettingsDtoOutput,
  UpdateNotificationSettingsDto,
} from "@/lib/api-contract/types.gen";
import { zNotificationSettingsDtoOutput } from "@/lib/api-contract/zod.gen";

import { apiRequest } from "./api";
import { apiKey, apiQuery, invalidateApi } from "./api-query";

const SETTINGS_PATH = "/v1/me/notification-settings";

/** Por onde os avisos chegam e quais tipos a pessoa quer receber. */
export type NotificationSettings = Omit<NotificationSettingsDtoOutput, "updatedAt">;

/** O que vale para uma conta nova (e no protótipo). */
export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  pushEnabled: true,
  emailEnabled: true,
  budgetAlertsEnabled: true,
  priceAlertsEnabled: true,
  unusualSpendingAlertsEnabled: true,
};

export function useNotificationSettings({ enabled }: { enabled: boolean }) {
  return useQuery(apiQuery(SETTINGS_PATH, zNotificationSettingsDtoOutput, { enabled }));
}

/** Grava só o que vier; a API decide os envios por estas preferências. */
export function useUpdateNotificationSettings() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (changes: UpdateNotificationSettingsDto) =>
      apiRequest(SETTINGS_PATH, zNotificationSettingsDtoOutput, { method: "PATCH", body: changes }),
    onSuccess: (settings) => {
      client.setQueryData(apiKey(SETTINGS_PATH), settings);
      void invalidateApi(client, "/v1/screens/");
    },
  });
}
