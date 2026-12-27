"use client";

import { useState } from "react";
import { AlertTriangle, Check, Loader2, Repeat, Save } from "lucide-react";
import InfoPopover from "@/components/ui/InfoPopover";
import { Skeleton } from "@/components/ui/Skeleton";
import { adminErrorMessage } from "@/lib/api/errors";
import { useSeriesSetting, useSetSeriesSetting, type SeriesSetting } from "@/lib/api/series";
import { Section } from "./Formulaire";

/* Les bornes de l'API, qui revérifie. */
const DELAIS = [
  { cle: "horizonWeeks", label: "Créneaux gardés, en semaines", min: 1, max: 12 },
  { cle: "confirmDays", label: "Confirmation demandée, jours avant", min: 5, max: 28 },
  { cle: "remindDays", label: "Rappel au client, jours avant", min: 4, max: 27 },
  { cle: "releaseDays", label: "Créneau libéré, jours avant", min: 3, max: 21 },
] as const;

type Brouillon = { enabled: boolean } & Record<(typeof DELAIS)[number]["cle"], string>;

const enTexte = (s: SeriesSetting): Brouillon => ({
  enabled: s.enabled,
  horizonWeeks: String(s.horizonWeeks),
  confirmDays: String(s.confirmDays),
  remindDays: String(s.remindDays),
  releaseDays: String(s.releaseDays),
});

/** Pourquoi les valeurs ne vont pas, ou `null`. */
function refus(v: SeriesSetting): string | null {
  for (const { cle, label, min, max } of DELAIS) {
    if (!Number.isInteger(v[cle]) || v[cle] < min || v[cle] > max) return `${label} : de ${min} à ${max}.`;
  }
  if (!(v.confirmDays > v.remindDays && v.remindDays > v.releaseDays)) {
    return "Dans l’ordre : la confirmation est demandée, puis rappelée, puis le créneau est libéré.";
  }
  if (v.horizonWeeks * 7 < v.confirmDays) return "Gardez les créneaux au moins jusqu’à la demande de confirmation.";
  return null;
}

/** « Sessions régulières » (27/12) : l'interrupteur et les délais. */
export function SessionsRegulieres() {
  const reglage = useSeriesSetting();
  const save = useSetSeriesSetting();
  const [brouillon, setBrouillon] = useState<Brouillon | null>(null);
  const v = brouillon ?? (reglage.data ? enTexte(reglage.data) : null);
  const valeurs: SeriesSetting | null = v && {
    enabled: v.enabled,
    horizonWeeks: Number(v.horizonWeeks),
    confirmDays: Number(v.confirmDays),
    remindDays: Number(v.remindDays),
    releaseDays: Number(v.releaseDays),
  };
  const probleme = brouillon && valeurs ? refus(valeurs) : null;

  return (
    <Section title="Sessions régulières" eyebrow="Réservations" Icon={Repeat}>
      {reglage.isError ? (
        <p role="alert" className="flex items-start gap-1.5 text-[12px] text-danger">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {adminErrorMessage(reglage.error)}
        </p>
      ) : !v ? (
        <Skeleton className="h-28 rounded-xl" />
      ) : (
        <>
          <div className="flex items-start gap-1.5">
            <label className="flex items-start gap-2.5">
              <input
                type="checkbox"
                checked={v.enabled}
                onChange={(e) => setBrouillon({ ...v, enabled: e.target.checked })}
                className="mt-0.5 h-4 w-4"
              />
              <span className="text-[13px] text-ink">Proposer « Régulièrement » à la réservation</span>
            </label>
            <InfoPopover label="Que change ce réglage ?">
              Éteint, plus aucune nouvelle série ; celles en cours continuent.
            </InfoPopover>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {DELAIS.map(({ cle, label, min, max }) => (
              <label key={cle} className="block">
                <span className="field-label">
                  {label} ({min} à {max})
                </span>
                <input
                  type="number"
                  min={min}
                  max={max}
                  value={v[cle]}
                  onChange={(e) => setBrouillon({ ...v, [cle]: e.target.value })}
                  className="input-base"
                />
              </label>
            ))}
          </div>
        </>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => valeurs && save.mutate(valeurs, { onSuccess: () => setBrouillon(null) })}
          disabled={brouillon === null || probleme !== null || save.isPending}
          className="btn btn-primary"
        >
          {save.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Save className="h-4 w-4" aria-hidden />
          )}
          Enregistrer
        </button>
        {probleme && (
          <span role="alert" className="text-[12px] text-danger">
            {probleme}
          </span>
        )}
        {save.isSuccess && brouillon === null && (
          <span className="flex items-center gap-1.5 text-[12px] text-success">
            <Check className="h-3.5 w-3.5" aria-hidden /> Réglages enregistrés.
          </span>
        )}
        {save.isError && (
          <span role="alert" className="text-[12px] text-danger">
            {adminErrorMessage(save.error)}
          </span>
        )}
      </div>
    </Section>
  );
}
