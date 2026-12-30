import { Icon, type IconName } from "@/components/ui/icon";
import { dropdownPillClass, filterChipClass } from "@/components/ui/chip";
import { cn } from "@/lib/utils";

/** Filtro por banco (um ativo por vez); `value` nulo é "Todos os bancos". */
export function BankFilter({
  banks,
  value,
  onChange,
  className,
}: {
  banks: readonly string[];
  value: string | null;
  onChange: (bank: string | null) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label="Filtrar por banco" className={cn("flex gap-2", className)}>
      {[null, ...banks].map((bank) => (
        <button
          key={bank ?? ""}
          type="button"
          aria-pressed={bank === value}
          onClick={() => onChange(bank)}
          className={filterChipClass(bank === value)}
        >
          {bank ?? "Todos os bancos"}
        </button>
      ))}
    </div>
  );
}

/** Período, categorias e tipo da lista de lançamentos (ainda só a aparência). */
export function TransactionMenus({ month, className }: { month: string; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <DropdownPill icon="calendar" label={month} />
      <DropdownPill icon="tag" label="Categorias" />
      <DropdownPill icon="filter" label="Saídas e entradas" />
    </div>
  );
}

/** Menu em pílula, com ícone e seta. */
function DropdownPill({ icon, label }: { icon: IconName; label: string }) {
  return (
    <button type="button" aria-haspopup="listbox" className={dropdownPillClass}>
      <Icon name={icon} size={16} />
      {label}
      <Icon name="chevron-down" size={14} />
    </button>
  );
}
