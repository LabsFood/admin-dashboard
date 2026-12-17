/** « 1 000 » (centimes) → « 10,00 € » ; le taux vient toujours de l'API. */
export const eur = (cents: number) =>
  (cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

export const taux = (bps: number) =>
  `${(bps / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} %`;

/** HT, taux de TVA et TTC, sur trois lignes. */
export function MontantHtTvaTtc({
  ht,
  tva,
  ttc,
  tauxBps,
  libelleTtc = "Total TTC",
}: {
  ht: number;
  tva: number;
  ttc: number;
  tauxBps: number | null;
  libelleTtc?: string;
}) {
  return (
    <dl className="mt-2 text-[13px] tabular-nums">
      <div className="flex justify-between py-0.5 text-ink-mid">
        <dt>Prix HT</dt>
        <dd className="font-semibold text-navy">{eur(ht)}</dd>
      </div>
      {tauxBps != null && (
        <div className="flex justify-between py-0.5 text-ink-mid">
          <dt>TVA à {taux(tauxBps)}</dt>
          <dd className="font-semibold text-navy">{eur(tva)}</dd>
        </div>
      )}
      <div className="mt-1 flex justify-between border-t border-cream-deep pt-1 font-bold text-navy">
        <dt>{libelleTtc}</dt>
        <dd>{eur(ttc)}</dd>
      </div>
    </dl>
  );
}

