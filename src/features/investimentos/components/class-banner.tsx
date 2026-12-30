import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

/** Faixa do tucano com degradê, fundo das faixas de classe (e dos avisos no lugar delas). */
export const classBannerClass =
  "mt-1.5 rounded-[0.875rem] border border-sand/25 bg-[linear-gradient(90deg,rgba(11,17,14,0.82)_0%,rgba(11,17,14,0.55)_55%,rgba(11,17,14,0.2)_100%),url(/images/marca/faixa-tucano.jpg)] bg-mata bg-cover bg-right px-3.5 py-3";

type ClassBannerProps = {
  label: string;
  /** "3 posições" ao lado do nome. */
  countLabel?: string;
  /** Total e parte da carteira; fora quando a lista está filtrada. */
  total?: { amount: string; share: string };
  isExpanded: boolean;
  onToggle: () => void;
  /** Id da lista de ativos que a faixa mostra e esconde. */
  controls: string;
};

/** Faixa que abre cada classe e mostra ou esconde os ativos dela ("Renda fixa · R$ 22.222,10"). */
export function ClassBanner({
  label,
  countLabel,
  total,
  isExpanded,
  onToggle,
  controls,
}: ClassBannerProps) {
  return (
    <button
      type="button"
      aria-expanded={isExpanded}
      aria-controls={controls}
      onClick={onToggle}
      className={cn(
        "flex w-full pressable items-baseline gap-2 text-left text-sand",
        classBannerClass,
      )}
    >
      <Icon
        name="chevron-down"
        size={18}
        className={cn(
          "shrink-0 self-center text-mist transition-transform duration-(--duration-move) ease-out-soft",
          !isExpanded && "-rotate-90",
        )}
      />
      <span className="flex grow items-baseline justify-between gap-2">
        <span className="text-15 font-bold">
          {label}
          {countLabel && <span className="font-normal text-mist">{` · ${countLabel}`}</span>}
        </span>
        {total && (
          <span className="text-14 whitespace-nowrap text-soft tabular-nums">
            <strong className="text-sand">{total.amount}</strong>
            {` · ${total.share}`}
          </span>
        )}
      </span>
    </button>
  );
}
