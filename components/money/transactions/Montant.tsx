import { bps, centimes } from "@/lib/api/money";

/** Un montant TTC, son HT et sa TVA dessous. */
export function Montant({
  item,
}: {
  item: {
    amountTtcCents: number;
    amountHtCents: number;
    amountVatCents: number;
    vatRateBps: number;
  };
}) {
  return (
    <span className="block whitespace-nowrap text-right tabular-nums">
      <strong className="block font-semibold text-navy">
        {centimes(item.amountTtcCents)} TTC
      </strong>
      <span className="block text-xs text-ink-soft">
        {centimes(item.amountHtCents)} HT + TVA {bps(item.vatRateBps)}{" "}
        {centimes(item.amountVatCents)}
      </span>
    </span>
  );
}
