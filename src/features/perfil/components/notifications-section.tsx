import { DeviceNotificationsAlert } from "@/components/states/device-notifications-alert";
import { ErrorBlock } from "@/components/states/state-block";
import { CheckboxRow } from "@/components/ui/form";
import type { NotificationSettings } from "@/lib/notification-settings";

import type { SettingsDraft } from "../use-settings-draft";

type NotificationOption = {
  key: keyof NotificationSettings;
  label: string;
};

const CHANNELS: NotificationOption[] = [
  { key: "pushEnabled", label: "Notificação no celular" },
  { key: "emailEnabled", label: "E-mail" },
];

const TYPES: NotificationOption[] = [
  { key: "budgetAlertsEnabled", label: "Tetos de gasto" },
  { key: "priceAlertsEnabled", label: "Alertas de preço" },
  { key: "unusualSpendingAlertsEnabled", label: "Compras fora do padrão" },
];

/** Por onde os avisos chegam e quais tipos a pessoa recebe. */
export function NotificationsSection({
  draft,
  isDeviceOff,
}: {
  draft: SettingsDraft;
  /** Notificações desligadas no aparelho (ou bloqueadas no navegador). */
  isDeviceOff: boolean;
}) {
  const { notifications, editNotifications } = draft;
  if (draft.hasNotificationsFailed) return <ErrorBlock />;
  if (!notifications) {
    return (
      <p role="status" className="m-0 text-14 text-mist">
        Carregando…
      </p>
    );
  }
  const group = (title: string, options: NotificationOption[]) => (
    <fieldset className="m-0 flex min-w-0 flex-col border-none p-0">
      <legend className="p-0 text-12 font-bold tracking-[.06em] text-caption uppercase">
        {title}
      </legend>
      {options.map((option) => (
        <CheckboxRow
          key={option.key}
          id={`aviso-${option.key}`}
          label={option.label}
          isSwitch
          checked={notifications[option.key]}
          onCheckedChange={(isOn) => editNotifications({ [option.key]: isOn })}
        />
      ))}
    </fieldset>
  );
  return (
    <div className="flex flex-col gap-4">
      {isDeviceOff && <DeviceNotificationsAlert />}
      <div className="grid grid-cols-1 gap-4 @tab:grid-cols-2 @tab:gap-x-8">
        {group("Por onde chegam", CHANNELS)}
        {group("O que avisar", TYPES)}
      </div>
    </div>
  );
}
