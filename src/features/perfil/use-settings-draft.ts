import { useEffect, useState } from "react";

import {
  DEFAULT_NOTIFICATION_SETTINGS,
  useNotificationSettings,
  useUpdateNotificationSettings,
  type NotificationSettings,
} from "@/lib/notification-settings";
import { useSession } from "@/lib/session";
import { useSettings, type DeviceSettings } from "@/stores/settings";

import { changedFields, editsAfterSaving } from "./changed-fields";

export type SettingsDraft = {
  device: DeviceSettings;
  editDevice: (changes: Partial<DeviceSettings>) => void;
  /** `undefined` enquanto carrega ou se a leitura falhou (`hasNotificationsFailed`). */
  notifications: NotificationSettings | undefined;
  editNotifications: (changes: Partial<NotificationSettings>) => void;
  hasNotificationsFailed: boolean;
  isDirty: boolean;
  isSaving: boolean;
  saveError: Error | null;
  /** Momento da última gravação; muda a cada uma (mostra o aviso de novo). */
  savedAt: number | null;
  save: () => void;
  discard: () => void;
};

const hasFields = (changes: object) => Object.keys(changes).length > 0;

/**
 * O rascunho de Configurações: aparência (neste aparelho) e avisos (na conta). Nada vale até
 * "Salvar alterações"; sair do site com mudanças pendentes pede confirmação do navegador.
 */
export function useSettingsDraft(): SettingsDraft {
  const { live } = useSession();
  const { save: saveDevice, ...savedDevice } = useSettings();
  const query = useNotificationSettings({ enabled: live });
  const update = useUpdateNotificationSettings();
  const [prototypeSettings, setPrototypeSettings] = useState(DEFAULT_NOTIFICATION_SETTINGS);
  const [deviceEdits, setDeviceEdits] = useState<Partial<DeviceSettings>>({});
  const [notificationEdits, setNotificationEdits] = useState<Partial<NotificationSettings>>({});
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const savedNotifications = live ? query.data : prototypeSettings;
  const deviceChanges = changedFields(deviceEdits, savedDevice);
  const notificationChanges = savedNotifications
    ? changedFields(notificationEdits, savedNotifications)
    : {};
  const isDirty = hasFields(deviceChanges) || hasFields(notificationChanges);

  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  function finishSaving() {
    saveDevice(deviceChanges);
    setDeviceEdits((current) => editsAfterSaving(current, deviceEdits));
    setNotificationEdits((current) => editsAfterSaving(current, notificationEdits));
    setSavedAt(Date.now());
  }

  function save() {
    if (!hasFields(notificationChanges)) return finishSaving();
    if (!live) {
      setPrototypeSettings((current) => ({ ...current, ...notificationChanges }));
      return finishSaving();
    }
    update.mutate(notificationChanges, { onSuccess: finishSaving });
  }

  return {
    device: { ...savedDevice, ...deviceEdits },
    editDevice: (changes) => setDeviceEdits((current) => ({ ...current, ...changes })),
    notifications: savedNotifications && { ...savedNotifications, ...notificationEdits },
    editNotifications: (changes) => setNotificationEdits((current) => ({ ...current, ...changes })),
    hasNotificationsFailed: live && !query.data && query.isError,
    isDirty,
    isSaving: update.isPending,
    saveError: update.error,
    savedAt,
    save,
    discard: () => {
      setDeviceEdits({});
      setNotificationEdits({});
      update.reset();
    },
  };
}
