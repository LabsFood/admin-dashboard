"use client";

import { Skeleton } from "@/components/ui/Skeleton";
import { useState } from "react";
import { AlertTriangle, Check, Flame, ShoppingBasket, Loader2, Save } from "lucide-react";
import InfoPopover from "@/components/ui/InfoPopover";
import {
  useFridgeAlert,
  useGroceriesSetting,
  useSetFridgeAlert,
  useSetGroceriesSetting,
} from "@/lib/api/bookings";
import { adminErrorMessage } from "@/lib/api/errors";
import { Section } from "./Formulaire";

/**
 * Les courses (Recettes lot 6) : `/admin/settings/groceries`. Le Budget Courses
 * (le même pour tous, montant de l'empreinte), le forfait conseillé, le délai
 * minimum avant l'heure limite d'annulation, « le silence vaut confirmation »
 * (éteint tant que le juridique ne l'a pas validé) et les frais du versement
 * instantané, à la charge du batch cooker.
 */
export function MontantsCourses() {
  const reglage = useGroceriesSetting();
  const save = useSetGroceriesSetting();
  type Brouillon = {
    budget: string;
    forfait: string;
    delai: string;
    silence: boolean;
    fraisPct: string;
    fraisMin: string;
  };
  const [brouillon, setBrouillon] = useState<Brouillon | null>(null);
  const d = reglage.data;
  const valeurs: Brouillon =
    brouillon ??
    (d
      ? {
          budget: String(d.budgetMaxCents / 100),
          forfait: String(d.recommendedShoppingFeeMinCents / 100),
          delai: String(d.minCancelNoticeMinutes),
          silence: d.silenceConfirms,
          fraisPct: String(d.instantPayoutFeeBps / 100),
          fraisMin: String(d.instantPayoutFeeMinCents / 100),
        }
      : { budget: "", forfait: "", delai: "", silence: false, fraisPct: "", fraisMin: "" });
  const num = (t: string) => Number(t.replace(",", "."));
  const budget = Math.round(num(valeurs.budget) * 100);
  const forfait = Math.round(num(valeurs.forfait) * 100);
  const delai = Math.round(num(valeurs.delai));
  const fraisBps = Math.round(num(valeurs.fraisPct) * 100);
  const fraisMin = Math.round(num(valeurs.fraisMin) * 100);
  const valide =
    budget >= 1_000 &&
    budget <= 100_000 &&
    forfait >= 0 &&
    forfait <= 20_000 &&
    delai >= 30 &&
    delai <= 1_440 &&
    fraisBps >= 0 &&
    fraisBps <= 1_000 &&
    fraisMin >= 0 &&
    fraisMin <= 1_000;
  const champ = (cle: keyof Brouillon) => ({
    value: valeurs[cle] as string,
    onChange: (e: { target: { value: string } }) => setBrouillon({ ...valeurs, [cle]: e.target.value }),
    inputMode: "decimal" as const,
    className: "input-base",
  });

  return (
    <Section title="Courses" eyebrow="Recettes" Icon={ShoppingBasket}>
      <p className="flex items-center gap-1 text-xs text-ink-mid">
        Le Budget Courses, le forfait conseillé et les règles du paiement des courses.
        <InfoPopover label="À quoi servent ces réglages ?">
          Le Budget Courses est le même pour tous les clients : c&apos;est le montant de
          l&apos;empreinte posée 48 h avant la séance et le maximum du mandat. Le forfait
          conseillé s&apos;affiche au batch cooker ; un forfait plus bas reste accepté. Le
          délai minimum sépare le message avant les courses de son heure limite
          d&apos;annulation. Une réservation garde le Budget en vigueur quand la carte a
          été enregistrée.
        </InfoPopover>
      </p>

      {reglage.isPending ? (
        <Skeleton className="h-10 rounded-xl" />
      ) : reglage.isLoadingError ? (
        <p role="alert" className="flex items-start gap-1.5 text-[12px] text-danger">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {adminErrorMessage(reglage.error)}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="field-label">Budget Courses, en euros (10 à 1 000)</span>
            <input id="groceries-budget-max" {...champ("budget")} />
          </label>
          <label className="block">
            <span className="field-label">Forfait courses conseillé, en euros (0 à 200)</span>
            <input id="groceries-fee-min" {...champ("forfait")} />
          </label>
          <label className="block">
            <span className="field-label">Délai minimum avant l&apos;heure limite, en minutes (30 à 1 440)</span>
            <input id="groceries-min-notice" {...champ("delai")} />
          </label>
          <label className="flex items-start gap-2 self-end pb-2">
            <input
              type="checkbox"
              checked={valeurs.silence}
              onChange={(e) => setBrouillon({ ...valeurs, silence: e.target.checked })}
              className="mt-0.5 h-4 w-4"
            />
            <span className="text-[13px] text-ink">
              Le silence vaut confirmation
              <InfoPopover label="Que change le silence ?">
                Éteint : le client doit cliquer « Confirmer les courses ». Allumé : sans
                annulation avant l&apos;heure limite, les courses sont confirmées, à condition
                que Brevo ait confirmé la remise de l&apos;e-mail. À n&apos;allumer qu&apos;après
                validation de la clause (article 8) par le juridique.
              </InfoPopover>
            </span>
          </label>
          <label className="block">
            <span className="field-label">Versement instantané : frais en % (0 à 10)</span>
            <input id="groceries-instant-pct" {...champ("fraisPct")} />
          </label>
          <label className="block">
            <span className="field-label">Versement instantané : frais minimum, en euros (0 à 10)</span>
            <input id="groceries-instant-min" {...champ("fraisMin")} />
          </label>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() =>
            save.mutate(
              {
                budgetMaxCents: budget,
                recommendedShoppingFeeMinCents: forfait,
                minCancelNoticeMinutes: delai,
                silenceConfirms: valeurs.silence,
                instantPayoutFeeBps: fraisBps,
                instantPayoutFeeMinCents: fraisMin,
              },
              { onSuccess: () => setBrouillon(null) },
            )
          }
          disabled={brouillon === null || !valide || save.isPending}
          className="btn btn-primary"
        >
          {save.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Save className="h-4 w-4" aria-hidden />
          )}
          Enregistrer les réglages
        </button>
        {brouillon !== null && !valide && (
          <span role="alert" className="text-[12px] text-danger">
            Budget 10 à 1 000 €, forfait 0 à 200 €, délai 30 à 1 440 min, frais 0 à 10 % et 0 à 10 €.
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

/**
 * Le seuil de l'alerte « au frais » (Recettes lot 3, LF-0271) :
 * `/admin/settings/fridge-alert`. Au-delà, la date « à manger avant » d'un plat
 * affiche une alerte, sans rien bloquer. 4 jours par défaut ; la valeur attend
 * la confirmation du référent hygiène (BLK-31).
 */
export function AlerteConservation() {
  const seuil = useFridgeAlert();
  const save = useSetFridgeAlert();
  const [brouillon, setBrouillon] = useState<string | null>(null);
  const valeur = brouillon ?? (seuil.data ? String(seuil.data.days) : "");
  const jours = Number(valeur);
  const valide = Number.isInteger(jours) && jours >= 1 && jours <= 14;

  return (
    <Section title="Alerte de conservation" eyebrow="Recettes" Icon={Flame}>
      <p className="flex items-center gap-1 text-xs text-ink-mid">
        Nombre de jours au réfrigérateur au-delà duquel une alerte s&apos;affiche.
        <InfoPopover label="À quoi sert ce seuil ?">
          Chaque plat d&apos;une prestation a une date « à manger avant ». Si elle
          dépasse ce nombre de jours après la prestation, le batch cooker et le client
          voient une alerte. Rien n&apos;est bloqué. La valeur de 4 jours vient du
          cahier des charges et reste à confirmer avec un référent hygiène.
        </InfoPopover>
      </p>

      {seuil.isPending ? (
        <Skeleton className="h-10 rounded-xl" />
      ) : seuil.isLoadingError ? (
        <p role="alert" className="flex items-start gap-1.5 text-[12px] text-danger">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {adminErrorMessage(seuil.error)}
        </p>
      ) : (
        <label className="block max-w-[12rem]">
          <span className="field-label">Jours au frais (1 à 14)</span>
          <input
            id="fridge-alert-days"
            type="number"
            min={1}
            max={14}
            step={1}
            value={valeur}
            onChange={(e) => setBrouillon(e.target.value)}
            aria-invalid={!valide}
            className="input-base"
          />
        </label>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => save.mutate(jours, { onSuccess: () => setBrouillon(null) })}
          disabled={brouillon === null || !valide || save.isPending}
          className="btn btn-primary"
        >
          {save.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Save className="h-4 w-4" aria-hidden />
          )}
          Enregistrer le seuil
        </button>
        {save.isSuccess && brouillon === null && (
          <span className="flex items-center gap-1.5 text-[12px] text-success">
            <Check className="h-3.5 w-3.5" aria-hidden /> Seuil enregistré.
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
