"use client";

import { useState } from "react";
import { ArrowRight, Power } from "lucide-react";
import Badge from "@/components/ui/Badge";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { GRID_TIERS, useSetChefTierGrid, type TierGridSetting } from "@/lib/api/admin";
import { adminErrorMessage } from "@/lib/api/errors";
import { batchCookers, grilleSeule, pourcent } from "./saisie";

/** Active ou désactive la grille telle qu'enregistrée, après avoir dit ce qui change. */
export default function EtatGrille({
  grille,
  modifiee,
}: {
  grille: TierGridSetting;
  /** Une saisie n'est pas enregistrée : on n'active pas des valeurs qu'on ne voit plus. */
  modifiee: boolean;
}) {
  const save = useSetChefTierGrid();
  const [ouvert, setOuvert] = useState(false);
  const { active, platformCommissionBps } = grille;
  const plateforme = pourcent(platformCommissionBps);
  const fermer = () => {
    setOuvert(false);
    save.reset();
  };

  return (
    <section className="card flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <Badge tone={active ? "success" : "warning"} dot>
          {active ? "Grille active" : "Grille désactivée"}
        </Badge>
        <p className="mt-1 text-sm text-ink-mid">
          {active ? (
            "Chaque batch cooker paie la commission de son palier."
          ) : (
            <>
              Tous les batch cookers paient la commission de la plateforme,{" "}
              <strong className="text-navy">{plateforme}</strong>. Les valeurs ci-dessous
              attendent l&apos;activation.
            </>
          )}
        </p>
        {modifiee && (
          <p className="mt-1 text-xs text-ink-soft">
            Enregistrez vos changements avant {active ? "de désactiver" : "d'activer"} la grille.
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => setOuvert(true)}
        disabled={modifiee}
        className={active ? "btn btn-outline" : "btn btn-navy"}
      >
        {!active && <Power className="h-4 w-4" aria-hidden />}
        {active ? "Désactiver la grille" : "Activer la grille"}
      </button>

      <ConfirmDialog
        open={ouvert}
        onClose={fermer}
        onConfirm={() =>
          save.mutate({ ...grilleSeule(grille), active: !active }, { onSuccess: fermer })
        }
        title={active ? "Désactiver la grille ?" : "Activer la grille ?"}
        lead="La commission change dès la prochaine réservation :"
        confirmLabel={active ? "Désactiver la grille" : "Activer la grille"}
        pending={save.isPending}
        error={save.isError ? adminErrorMessage(save.error) : null}
      >
        <ul className="mt-3 divide-y divide-[rgba(0,35,75,0.07)] text-sm">
          {GRID_TIERS.map((t) => {
            const palier = pourcent(grille.tiers[t].showcaseCommissionBps);
            return (
              <li key={t} className="flex items-center gap-3 py-2">
                <span className="min-w-0 flex-1">
                  <strong className="text-navy">{grille.labels[t]}</strong>{" "}
                  <span className="text-xs text-ink-soft">
                    {batchCookers(grille.chefCounts[t])}
                  </span>
                </span>
                <span className="tabular-nums text-ink-soft">{active ? palier : plateforme}</span>
                <ArrowRight className="h-3.5 w-3.5 text-ink-soft" aria-label="devient" />
                <strong className="min-w-10 text-right tabular-nums text-navy">
                  {active ? plateforme : palier}
                </strong>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-xs text-ink-mid">
          Taux sur un client vitrine. Les réservations et les offres déjà faites gardent leur
          commission.
        </p>
      </ConfirmDialog>
    </section>
  );
}
