"use client";

import { Send } from "lucide-react";
import { centsToEuros, previewOffer } from "@/lib/api/quotes";

/** Les bornes de l'API (10 € à 20 000 €), répétées pour le message : elle revérifie. */
export function netEnCentimes(net: string) {
  const cents = Math.round(Number(net.replace(",", ".")) * 100);
  const valide = net.trim() !== "" && Number.isFinite(cents) && cents >= 1000 && cents <= 2_000_000;
  return { cents, valide };
}

/**
 * Chiffrer au nom du batch cooker : on saisit son **net**, le prix client vient
 * du taux de commission. Rien ne part d'ici : « Envoyer au client » ouvre la
 * confirmation, qui montre ce que le client va lire.
 */
export default function OfferEditor({
  chefName,
  net,
  onNet,
  conditions,
  onConditions,
  commissionBps,
  erreur,
  enCours,
  onEnvoyer,
  onAnnuler,
}: {
  chefName: string;
  net: string;
  onNet: (v: string) => void;
  conditions: string;
  onConditions: (v: string) => void;
  /** `null` tant que le taux n'est pas chargé : pas d'aperçu, pas d'envoi. */
  commissionBps: number | null;
  erreur: string | null;
  enCours: boolean;
  onEnvoyer: () => void;
  onAnnuler: () => void;
}) {
  const { cents, valide } = netEnCentimes(net);
  const apercu = valide && commissionBps != null ? previewOffer(cents, commissionBps) : null;

  return (
    <div className="flex flex-col gap-3.5">
      <h4 className="font-display text-base font-bold leading-snug text-navy">
        Chiffrer au nom de {chefName}
      </h4>

      <label className="block">
        <span className="field-label">Net du batch cooker (€)</span>
        <input
          type="number"
          min={10}
          max={20000}
          step="0.01"
          inputMode="decimal"
          value={net}
          onChange={(e) => onNet(e.target.value)}
          placeholder="170"
          aria-invalid={(net.trim() !== "" && !valide) || undefined}
          className="input-base font-mono tabular-nums"
          autoFocus
        />
        <span className="mt-1 block text-xs leading-relaxed text-ink-soft">
          {net.trim() !== "" && !valide ? (
            <span className="text-danger">Le net est compris entre 10 € et 20 000 €.</span>
          ) : (
            "Ce qu’il touche. Le prix client est calculé avec la commission."
          )}
        </span>
      </label>

      {apercu && (
        <dl className="space-y-1 rounded-md bg-paper px-3 py-2.5 text-[13px] text-ink-mid">
          <Ligne label="Commission" value={centsToEuros(apercu.commissionCents)} />
          <Ligne label="Prix client" value={centsToEuros(apercu.clientPriceCents)} fort />
          <Ligne label="Après crédit d’impôt" value={centsToEuros(apercu.afterTaxCreditCents)} />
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
