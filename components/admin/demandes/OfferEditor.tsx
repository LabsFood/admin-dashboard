"use client";

import { Send } from "lucide-react";
import { previewOffer, type PricingRules } from "@/lib/api/quotes";

/** « 181,82 € » : les centimes toujours écrits, pour des lignes qui s'additionnent. */
const euros = (cents: number) =>
  (cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

const taux = (bps: number) => `${(bps / 100).toLocaleString("fr-FR")} %`;

/** Les bornes de l'API, répétées pour le message : elle revérifie. */
const PRIX_MAX_CENTS = 2_000_000;
const NET_MIN_CENTS = 1_000;

/** Le prix saisi, son aperçu, et ce qui empêche de l'envoyer. */
export function lirePrix(prix: string, rules: PricingRules | null) {
  const cents = Math.round(Number(prix.replace(",", ".")) * 100);
  if (prix.trim() === "") return { cents, apercu: null, refus: null };
  if (!Number.isFinite(cents) || cents <= 0)
    return { cents, apercu: null, refus: "Indiquez le prix payé par le client." };
  if (cents > PRIX_MAX_CENTS)
    return { cents, apercu: null, refus: "Le prix ne peut pas dépasser 20 000 € TTC." };
  const apercu = rules ? previewOffer(cents, rules) : null;
  if (apercu && apercu.netCents < NET_MIN_CENTS)
    return {
      cents,
      apercu: null,
      refus: "Prix trop bas : le batch cooker toucherait moins de 10 € net.",
    };
  return { cents, apercu, refus: null };
}

/**
 * Chiffrer au nom du batch cooker : on saisit ce que **paie le client**, TTC, et le net
 * du batch cooker s'en déduit (MajorD, 22/12), comme dans son propre espace. Rien ne part
 * d'ici : « Envoyer au client » ouvre la confirmation, qui montre ce que le client va lire.
 */
export default function OfferEditor({
  chefName,
  prix,
  onPrix,
  conditions,
  onConditions,
  rules,
  tauxIndisponibles,
  erreur,
  enCours,
  onEnvoyer,
  onAnnuler,
}: {
  chefName: string;
  /** En euros, TTC. */
  prix: string;
  onPrix: (v: string) => void;
  conditions: string;
  onConditions: (v: string) => void;
  /** `null` tant que les taux ne sont pas chargés : pas d'aperçu, pas d'envoi. */
  rules: PricingRules | null;
  tauxIndisponibles: boolean;
  erreur: string | null;
  enCours: boolean;
  onEnvoyer: () => void;
  onAnnuler: () => void;
}) {
  const { apercu, refus } = lirePrix(prix, rules);

  return (
    <div className="flex flex-col gap-3.5">
      <h4 className="font-display text-base font-bold leading-snug text-navy">
        Chiffrer au nom de {chefName}
      </h4>

      <label className="block">
        <span className="field-label">Prix payé par le client (€ TTC)</span>
        <input
          type="number"
          step="0.01"
          inputMode="decimal"
          value={prix}
          onChange={(e) => onPrix(e.target.value)}
          placeholder="220"
          aria-invalid={refus !== null || undefined}
          className="input-base font-mono tabular-nums"
          autoFocus
        />
        <span className="mt-1 block text-xs leading-relaxed text-ink-soft">
          {refus ? (
            <span className="text-danger">{refus}</span>
          ) : tauxIndisponibles ? (
            <span className="text-danger">Les taux n’ont pas pu être lus. Rechargez la page.</span>
          ) : (
            "TVA comprise. Le net du batch cooker est calculé dessous."
          )}
        </span>
      </label>

      {apercu && rules && (
        <dl className="space-y-1 rounded-md bg-paper px-3 py-2.5 text-[13px] text-ink-mid">
          <Ligne label="Prix HT" value={euros(apercu.htCents)} />
          <Ligne label={`TVA (${taux(rules.saleVatRateBps)})`} value={euros(apercu.vatCents)} />
          <Ligne
            label={`Commission (${taux(rules.commissionBps)} du HT)`}
            value={`− ${euros(apercu.commissionCents)}`}
          />
          <Ligne label="Net du batch cooker" value={euros(apercu.netCents)} fort />
          <Ligne
            label="Client, après crédit d’impôt"
            value={euros(apercu.afterTaxCreditCents)}
          />
        </dl>
      )}

      <label className="block">
        <span className="field-label">Conditions, pour le client</span>
        <textarea
          value={conditions}
          onChange={(e) => onConditions(e.target.value)}
          rows={2}
          maxLength={2000}
          placeholder="Courses et rangement compris."
          className="input-base resize-y"
        />
      </label>

      {erreur && (
        <p role="alert" className="text-xs leading-relaxed text-danger">
          {erreur}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onEnvoyer}
          disabled={!apercu || enCours}
          className="btn btn-navy min-h-10 flex-1"
        >
          <Send className="h-4 w-4" aria-hidden /> Envoyer au client
        </button>
        <button type="button" onClick={onAnnuler} className="btn btn-ghost min-h-10">
          Annuler
        </button>
      </div>
    </div>
  );
}

function Ligne({ label, value, fort }: { label: string; value: string; fort?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt>{label}</dt>
      <dd
        className={
          fort
            ? "font-display text-base font-bold text-navy tabular-nums"
            : "font-mono font-medium text-ink tabular-nums"
        }
      >
        {value}
      </dd>
    </div>
  );
}
