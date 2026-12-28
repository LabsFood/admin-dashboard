"use client";

import { useState } from "react";
import { AlertTriangle, Check, Loader2 } from "lucide-react";
import { useChefTierNames, useSetChefTier } from "@/lib/api/admin";
import { CHEF_TIERS, type ChefTier, type SubscriptionPlan } from "@/lib/api/chefs";
import InfoPopover from "@/components/ui/InfoPopover";
import TierRules from "@/components/admin/TierRules";
import { adminErrorMessage } from "@/lib/api/errors";
import { formatDate } from "@/lib/utils";

/** Pilote est gratuit et le palier 4 n'a pas de prix : pas de formule à choisir. */
const avecAbonnement = (tier: ChefTier) => tier === "tier_2" || tier === "tier_3";

/**
 * Le palier du batch cooker et sa formule : noms, prix et commissions se règlent
 * dans Finances › Paliers. Rien n'est prélevé d'ici : un batch cooker qui paie son
 * abonnement en change lui-même, depuis son espace.
 */
export function Palier({
  chefProfileId,
  actuel,
  abonnement,
  pauseDepuis,
}: {
  chefProfileId: string;
  actuel: ChefTier;
  abonnement?: { plan: SubscriptionPlan | null; billed: boolean };
  pauseDepuis?: string | null;
}) {
  const save = useSetChefTier(chefProfileId);
  const noms = useChefTierNames();
  const [tier, setTier] = useState<ChefTier>(actuel);
  const [plan, setPlan] = useState<SubscriptionPlan>(abonnement?.plan ?? "committed");
  const nom = (t: ChefTier) =>
    noms.data?.labels[t] ?? `Palier ${CHEF_TIERS.indexOf(t) + 1}`;

  const choisi = avecAbonnement(tier) ? plan : null;
  const inchange = tier === actuel && choisi === (abonnement?.plan ?? null);
  const verrou = pauseDepuis
    ? `Activité en pause depuis le ${formatDate(pauseDepuis)}. Il la reprend depuis son espace.`
    : abonnement?.billed
      ? "Il paie son abonnement par carte : il change de palier depuis son espace."
      : null;

  return (
    <div className="hairline mt-4 border-t pt-4">
      <p className="flex items-center gap-1 text-[13px] font-semibold text-navy">
        Palier
        <InfoPopover label="À quoi sert le palier ?">
          Le batch cooker voit ce nom dans son espace. Le palier dit ce qu&apos;il
          peut faire et la commission de ses prochaines réservations. Chaque
          changement est tracé dans le journal d&apos;audit.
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

      {verrou ? (
        <p className="mt-2 text-[13px] leading-relaxed text-ink-mid">{verrou}</p>
      ) : (
        <div className="mt-2 flex flex-wrap items-end gap-3">
          <label className="min-w-44 flex-1">
            <span className="field-label">Palier</span>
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
          {avecAbonnement(tier) && (
            <label className="min-w-44 flex-1">
              <span className="field-label">Abonnement</span>
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value as SubscriptionPlan)}
                className="input-base"
              >
                <option value="committed">Engagé 12 mois</option>
                <option value="monthly">Sans engagement</option>
              </select>
            </label>
          )}
          <button
            type="button"
            onClick={() => save.mutate({ tier, plan: choisi })}
            disabled={inchange || save.isPending}
            className="btn btn-primary btn-sm mb-1"
          >
            {save.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <Check className="h-3.5 w-3.5" aria-hidden />
            )}
            Enregistrer
          </button>
        </div>
      )}

      {save.isSuccess && inchange && (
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
