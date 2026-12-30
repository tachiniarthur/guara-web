import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as z from "zod";

import { apiRequest } from "@/lib/api";
import type {
  NotificationItemsDtoOutput,
  NotificationsScreenDtoOutput,
} from "@/lib/api-contract/types.gen";
import {
  zNotificationItemsDtoOutput,
  zNotificationsScreenDtoOutput,
} from "@/lib/api-contract/zod.gen";
import { apiKey, apiQuery, invalidateApi, withCursor, type ApiPath } from "@/lib/api-query";

export type NotificationsSummary = NotificationsScreenDtoOutput;
export type NotificationItem = NotificationItemsDtoOutput["items"][number];
export type NotificationTarget = NonNullable<NotificationItem["target"]>;
export type NotificationTopic = "all" | "spending" | "investments" | "account";

const SCREEN_PATH = "/v1/screens/notifications";
const NOTIFICATIONS_PATH = "/v1/notifications";
/** Um aviso novo aparece mais cedo que a mudança das outras telas. */
const STALE_TIME = 60_000;

/** Quantos avisos novos, por onde eles chegam e os do mês. */
export function useNotificationsSummary({ enabled }: { enabled: boolean }) {
  return useQuery(
    apiQuery(SCREEN_PATH, zNotificationsScreenDtoOutput, { enabled, staleTime: STALE_TIME }),
  );
}

/** Os avisos do assunto, dos mais novos aos mais antigos, uma página por vez. */
export function useNotificationItems(topic: NotificationTopic, { enabled }: { enabled: boolean }) {
  const path: ApiPath = `${SCREEN_PATH}/items${topic === "all" ? "" : `?topic=${topic}`}`;
  return useInfiniteQuery({
    queryKey: apiKey(path),
    queryFn: ({ pageParam, signal }) =>
      apiRequest(withCursor(path, pageParam), zNotificationItemsDtoOutput, { signal }),
    initialPageParam: "",
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    select: ({ pages }) => pages.flatMap((page) => page.items),
    enabled,
    staleTime: STALE_TIME,
  });
}

/** Marca um aviso (pelo id) ou todos (`"all"`) como lidos. */
export function useMarkNotificationsRead() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (target: string) => {
      const path: ApiPath =
        target === "all"
          ? `${NOTIFICATIONS_PATH}/read-all`
          : `${NOTIFICATIONS_PATH}/${target}/read`;
      return apiRequest(path, z.unknown(), { method: "POST" });
    },
    onSuccess: () => invalidateApi(client, NOTIFICATIONS_PATH),
  });
}
