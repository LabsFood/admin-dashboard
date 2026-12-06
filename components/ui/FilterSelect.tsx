"use client";

import { Select } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/* ─────────────────────────────────────────────────────────────────────────────
   Un filtre replié en liste déroulante, avec le nombre de lignes par choix.

   Pour les filtres trop nombreux pour tenir en onglets (`FilterTabs`) : au-delà
   de cinq, la rangée déborde et les derniers choix ne se voient plus.
   ───────────────────────────────────────────────────────────────────────────── */

export interface SelectOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export default function FilterSelect<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  /** Pour les lecteurs d'écran : « Filtrer par état ». */
  label: string;
  options: SelectOption<T>[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  const courant = options.find((o) => o.id === value);
  return (
    <Select.Root value={value} onValueChange={(v) => v && onChange(v as T)}>
      <Select.Trigger
        aria-label={label}
        className={cn(
          "input-base flex min-h-10 items-center justify-between gap-3 text-left font-semibold text-navy data-[popup-open]:border-navy",
          className,
        )}
      >
        <span className="truncate">{courant?.label}</span>
        <span className="flex shrink-0 items-center gap-2 text-ink-soft">
          {courant?.count !== undefined && (
            <span className="text-[13px] font-normal tabular-nums">{courant.count}</span>
          )}
          <Select.Icon>
            <ChevronDown className="h-4 w-4" aria-hidden />
          </Select.Icon>
        </span>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner
          sideOffset={6}
          alignItemWithTrigger={false}
          collisionPadding={8}
          className="z-[60]"
        >
          {/* slow-out : la liste se pose en 150 ms */}
          <Select.Popup className="max-h-[min(26rem,var(--available-height))] min-w-[max(var(--anchor-width),15rem)] origin-[var(--transform-origin)] overflow-y-auto rounded-lg border border-[rgba(0,35,75,0.16)] bg-paper p-1.5 outline-none transition-[opacity,transform] duration-150 ease-out data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 motion-reduce:transition-none">
            {options.map((o) => (
              <Select.Item
                key={o.id}
                value={o.id}
                className="flex min-h-10 cursor-default select-none items-center gap-2 rounded-md px-2.5 text-sm text-ink outline-none data-[highlighted]:bg-cream-soft data-[selected]:font-semibold data-[selected]:text-navy"
              >
                <span className="flex w-4 shrink-0 justify-center">
                  <Select.ItemIndicator>
                    <Check className="h-4 w-4 text-navy" aria-hidden />
                  </Select.ItemIndicator>
                </span>
                <Select.ItemText>{o.label}</Select.ItemText>
                {o.count !== undefined && (
                  <span className="ml-auto pl-4 text-[13px] font-normal tabular-nums text-ink-soft">
                    {o.count}
                  </span>
                )}
              </Select.Item>
            ))}
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
