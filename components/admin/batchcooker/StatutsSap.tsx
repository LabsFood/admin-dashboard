"use client";

import { useState } from "react";
import { AlertTriangle, Check, Loader2, ShieldCheck } from "lucide-react";
import {
  useChefTierNames,
  useSetChefTier,
  useSetSapExternalStatus,
  SAP_EXTERNAL_LABEL,
  SAP_EXTERNAL_STATUSES,
  type SapExternalStatus,
} from "@/lib/api/admin";
import { CHEF_TIERS, type ChefTier } from "@/lib/api/chefs";
import InfoPopover from "@/components/ui/InfoPopover";
import TierRules from "@/components/admin/TierRules";
import { adminErrorMessage } from "@/lib/api/errors";

/* ── Le statut SAP instruit par la maison ──────────────────────────────────── */

/**
 * L'avance immédiate URSSAF.
 *
 * Ce statut décide si un client peut utiliser l'avance immédiate pour payer.
 * Il s'obtient auprès de l'URSSAF, pas chez nous : la console ne fait que
 * **noter la réponse** reçue. L'espace du batch cooker l'affiche en lecture
 * seule.
 *
 * Le CESU n'a plus de statut par batch cooker depuis le 25/11 : les titres
 * sont encaissés sur le NAN unique de Lab’s Food.
 */
export function StatutsSap({
  chefProfileId,
  urssafActuel,
}: {
  chefProfileId: string;
  urssafActuel?: SapExternalStatus | null;
}) {
  const save = useSetSapExternalStatus(chefProfileId);
  const [urssaf, setUrssaf] = useState<SapExternalStatus>(
    urssafActuel ?? "not_started",
  );

  const rien = urssaf === (urssafActuel ?? "not_started");

  return (
    <div className="hairline mt-4 border-t pt-4">
      <p className="flex items-center gap-2 text-[13px] font-semibold text-navy">
        <ShieldCheck className="h-3.5 w-3.5 text-ink-soft" aria-hidden /> Avance
        immédiate URSSAF
      </p>
      <p className="mt-0.5 max-w-prose text-xs leading-relaxed text-ink-soft">
        Notez ici ce que l&apos;URSSAF a répondu. Ce statut décide si un client
        peut payer ce batch cooker avec l&apos;avance immédiate, et son espace
        l&apos;affiche sans pouvoir le changer.
      </p>

      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="min-w-44 flex-1">
          <span className="field-label">Avance immédiate URSSAF</span>
          <select
            value={urssaf}
            onChange={(e) => setUrssaf(e.target.value as SapExternalStatus)}
            className="input-base"
          >
            {SAP_EXTERNAL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {SAP_EXTERNAL_LABEL[s]}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => save.mutate({ urssafTiersPrestationStatus: urssaf })}
          disabled={rien || save.isPending}
          className="btn btn-primary btn-sm"
        >
          {save.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
          ) : (
            <Check className="h-3.5 w-3.5" aria-hidden />
          )}
          Enregistrer
        </button>
      </div>

      {save.isSuccess && (
        <p className="mt-2 flex items-start gap-1.5 text-[12px] text-success">
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          Statut enregistré. Son espace l&apos;affiche désormais.
        </p>
      )}
      {save.isError && (
        <p role="alert" className="mt-2 flex items-start gap-1.5 text-[12px] text-danger">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {adminErrorMessage(save.error)}
        </p>
      )}
      <p className="mt-2 max-w-prose text-xs leading-relaxed text-ink-soft">
        Le CESU n&apos;a plus de statut par batch cooker : il est encaissé sur le
        NAN de Lab’s Food. Le batch cooker choisit seulement
        s&apos;il l&apos;accepte, dans son espace Rémunération.
      </p>
    </div>
  );
}

/** Le palier du batch cooker (module Recettes, R34). Ses noms se règlent dans Paramètres. */
export function Palier({ chefProfileId, actuel }: { chefProfileId: string; actuel: ChefTier }) {
  const save = useSetChefTier(chefProfileId);
  const noms = useChefTierNames();
  const [tier, setTier] = useState<ChefTier>(actuel);
  const nom = (t: ChefTier) =>
    noms.data?.labels[t] ?? `Palier ${CHEF_TIERS.indexOf(t) + 1}`;

  return (
    <div className="hairline mt-4 border-t pt-4">
      <p className="flex items-center gap-1 text-[13px] font-semibold text-navy">
        Palier
        <InfoPopover label="À quoi sert le palier ?">
          Le batch cooker voit ce nom dans son espace. Le palier dit ce qu&apos;il
          peut faire et la commission qu&apos;il paie ; tous sont au palier 1 pour
          l&apos;instant. Chaque changement est tracé dans le journal d&apos;audit.
        </InfoPopover>
      </p>
      {noms.data?.rules?.[actuel] && (
        <div className="mt-2">
          <p className="mb-1 text-[12px] font-semibold text-ink-mid">
            Ce que permet {nom(actuel)}
          </p>
          <TierRules rule={noms.data.rules[actuel]} />
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-end gap-3">
        <label className="min-w-44 flex-1">
          <span className="sr-only">Palier du batch cooker</span>
          <select
            value={tier}
            onChange={(e) => setTier(e.target.value as ChefTier)}
            className="input-base"
          >
            {CHEF_TIERS.map((t) => (
              <option key={t} value={t}>
                {nom(t)}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => save.mutate(tier)}
          disabled={tier === actuel || save.isPending}
          className="btn btn-primary btn-sm"
        >
          {save.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
          ) : (
            <Check className="h-3.5 w-3.5" aria-hidden />
          )}
          Enregistrer
        </button>
      </div>

      {save.isSuccess && tier === actuel && (
        <p className="mt-2 flex items-start gap-1.5 text-[12px] text-success">
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          Palier enregistré : {nom(actuel)}.
        </p>
      )}
      {save.isError && (
        <p role="alert" className="mt-2 flex items-start gap-1.5 text-[12px] text-danger">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {adminErrorMessage(save.error)}
        </p>
      )}
    </div>
  );
}
