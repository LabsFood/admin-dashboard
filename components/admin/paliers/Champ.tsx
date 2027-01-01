import { cn } from "@/lib/utils";

/** Un nombre et son unité, aligné à droite comme dans un tableau. */
export default function Champ({
  label,
  value,
  onChange,
  unite,
  invalide,
  sous,
}: {
  /** Lu par un lecteur d'écran, ex. « Atelier, commission vitrine ». */
  label: string;
  value: string;
  onChange: (v: string) => void;
  unite: string;
  invalide?: boolean;
  /** Sous le champ : le HT et la TVA, ou ce qui ne va pas. */
  sous?: string;
}) {
  return (
    <div>
      <span className="relative block">
        <input
          aria-label={label}
          aria-invalid={invalide || undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          inputMode="decimal"
          className="input-base pr-9 text-right tabular-nums"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-soft"
        >
          {unite}
        </span>
      </span>
      {sous && (
        <span
          className={cn(
            "mt-1 block text-right text-[11px]",
            invalide ? "text-danger" : "text-ink-soft",
          )}
        >
          {sous}
        </span>
      )}
    </div>
  );
}
