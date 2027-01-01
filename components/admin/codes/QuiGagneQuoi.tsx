"use client";

import { useState } from "react";
import InfoPopover from "@/components/ui/InfoPopover";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs } from "@/components/uistacks/tabs";
import { useChefTierGrid } from "@/lib/api/admin";
import type { ChefTier } from "@/lib/api/chefs";
import { usePromoGains, type PromoKind } from "@/lib/api/codes";
import { adminErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { euros, pourcent } from "./outils";

/** Ce que gagnent le client, le batch cooker et Lab’s Food, sur une session type et sur la campagne. */
export default function QuiGagneQuoi({
  kind,
  value,
  sessions,
}: {
  kind: PromoKind;
  /** `null` tant que la réduction n'est pas lisible. */
  value: number | null;
  sessions: number | null;
}) {
  const gains = usePromoGains(kind, value);
  const grille = useChefTierGrid();
  const [choisi, setPalier] = useState<ChefTier>("tier_2");

  const g = gains.data;
  const tiers = g?.tiers ?? [];
  const palier = tiers.find((t) => t.tier === choisi) ?? tiers[0];
  const session = g ? `${(g.sessionTtcCents / 100).toLocaleString("fr-FR")} €` : "";
  const ht = g ? euros((g.sessionTtcCents * 10_000) / (10_000 + g.vatRateBps)) : "";
  const chefs = kind === "commission";

  return (
    <section className="card p-4">
      <h3 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-navy">
        Qui gagne quoi
        <InfoPopover label="Comment c’est calculé">
          Estimation sur une session à {session || "150 €"} TTC, avec un client venu par la vitrine.
        </InfoPopover>
      </h3>
      {value === null ? (
        <p className="text-[13px] text-ink-mid">Indiquez la réduction pour voir l’estimation.</p>
      ) : gains.isLoadingError && !g ? (
        <p role="alert" className="text-[13px] text-danger">
          {adminErrorMessage(gains.error)}
        </p>
      ) : !g || !palier ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <>
          {tiers.length > 1 && (
            <Tabs
              variant="pill"
              size="sm"
              layout="stretch"
              label="Palier du batch cooker"
              value={palier.tier ?? undefined}
              onValueChange={(v) => setPalier(v as ChefTier)}
              items={tiers.map((t) => ({
                value: t.tier!,
                label: grille.data?.labels[t.tier!] ?? `Palier ${t.tier!.slice(-1)}`,
              }))}
            />
          )}
          <table className="mt-3 w-full">
            <thead>
              <tr className="text-xs text-ink-soft">
                <th className="pb-2 text-left font-semibold">Session à {session} TTC</th>
                <th className="pb-2 text-right font-semibold">Par session</th>
                <th className="pb-2 pl-3 text-right font-semibold">
                  {sessions ? `Pour ${sessions.toLocaleString("fr-FR")}` : "Au total"}
                </th>
              </tr>
            </thead>
            <tbody>
              {!chefs && (
                <Ligne
                  titre="Le client économise"
                  sous="TTC, avant crédit d’impôt"
                  cents={palier.clientSavesCents}
                  n={sessions}
                />
              )}
              <Ligne
                titre="Le batch cooker touche"
                sous={
                  chefs
                    ? `Dont ${euros(palier.reductionHtCents)} de commission offerte`
                    : "Son net ne change pas"
                }
                cents={palier.chefNetCents}
                n={sessions}
              />
            </tbody>
            <tbody>
              <tr>
                <th
                  colSpan={3}
                  scope="rowgroup"
                  className="border-t border-[rgba(0,35,75,0.16)] pb-2 pt-4 text-left text-xs font-semibold text-ink-soft"
                >
                  Lab’s Food, montants HT
                </th>
              </tr>
              <Ligne
                titre="Commission normale"
                sous={`${pourcent(palier.commissionBps)} de ${ht} HT`}
                cents={palier.commissionCents}
                n={sessions}
              />
              <Ligne
                titre="Réduction offerte"
                sous={
                  chefs
                    ? `${pourcent(value)} de la commission`
                    : kind === "percent"
                      ? `${pourcent(value)} de ${ht} HT, TVA ${pourcent(g.vatRateBps)} en plus`
                      : `TVA ${pourcent(g.vatRateBps)} en plus`
                }
                cents={-palier.reductionHtCents}
                n={sessions}
              />
              <Ligne titre="Frais bancaires" sous="Estimation" cents={-palier.feesCents} n={sessions} />
              <Ligne
                fort
                titre={palier.leftCents < 0 ? "Nous perdons" : "Il nous reste"}
                cents={palier.leftCents}
                n={sessions}
              />
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}

function Ligne({
  titre,
  sous,
  cents,
  n,
  fort,
}: {
  titre: string;
  sous?: string;
  cents: number;
  n: number | null;
  fort?: boolean;
}) {
  const montant = cn(
    "whitespace-nowrap py-2 pl-3 text-right text-[13px] font-semibold tabular-nums",
    fort && cents < 0 ? "text-danger" : "text-navy",
  );
  return (
    <tr className="border-t border-[rgba(0,35,75,0.08)] align-top">
      <td className={cn("py-2 pr-2 text-[13px]", fort ? "font-semibold text-navy" : "text-ink-mid")}>
        {titre}
        {sous && <span className="block text-xs font-normal text-ink-soft">{sous}</span>}
      </td>
      <td className={montant}>{euros(cents)}</td>
      <td className={montant}>{n ? euros(cents * n) : "—"}</td>
    </tr>
  );
}
