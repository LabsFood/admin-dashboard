"use client";

import { useState } from "react";
import { AlertTriangle, Check, Landmark } from "lucide-react";
import ChefFormules from "@/components/admin/formules/ChefFormules";
import InfoPopover from "@/components/ui/InfoPopover";
import { useChefFormules, useFormulesSummary } from "@/lib/api/formules";
import { TAX_CREDIT_BPS } from "@/lib/api/quotes";
import { cn } from "@/lib/utils";

/* ─────────────────────────────────────────────────────────────────────────────
   Formules et tarifs — uniquement la table `service_offers` (MajorD, 08/12).

   L'ancienne table `formules` servait à la démo : elle n'est plus lue. Chaque
   batch cooker vend ses formules ; l'équipe les voit toutes, avec leur chiffre
   d'affaires, et peut en ajouter, en corriger ou en retirer.

   Le premier chiffre est celui sur lequel on agit : les batch cookers en ligne
   qu'aucun client ne peut réserver. Un clic restreint la liste à eux.
   ───────────────────────────────────────────────────────────────────────────── */

export default function FormulesPage() {
  const offres = useChefFormules();
  const resume = useFormulesSummary();
  const [sansFormule, setSansFormule] = useState(false);

  const liste = offres.data ?? [];
  const bloques = resume.data?.chefsWithoutActiveOffer.length;
  const credit = `${(TAX_CREDIT_BPS / 100).toLocaleString("fr-FR")} %`;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div
          className={cn(
            "card flex items-center gap-3 p-5",
            sansFormule && "ring-2 ring-warning",
          )}
        >
          <span
            aria-hidden
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warning-soft text-[#8a5a00]"
          >
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => setSansFormule((v) => !v)}
              disabled={!bloques}
              aria-pressed={sansFormule}
              className="text-left disabled:cursor-default"
            >
              <span className="block font-display text-2xl font-bold text-navy tabular-nums">
                {resume.isPending ? "…" : (bloques ?? "—")}
              </span>
            </button>
            <p className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-ink-soft">
              {bloques === 1 ? "Batch cooker sans formule active" : "Batch cookers sans formule active"}
              <InfoPopover label="Que veut dire « sans formule active » ?">
                Un batch cooker en ligne sans formule active ne peut être réservé par
                aucun client. Cliquez sur le chiffre pour ne voir que ceux-là.
              </InfoPopover>
            </p>
          </div>
        </div>

        <div className="card flex items-center gap-3 p-5">
          <span
            aria-hidden
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-pale text-teal"
          >
            <Check className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold text-navy tabular-nums">
              {offres.isPending
                ? "…"
                : `${liste.filter((o) => o.active).length}/${liste.length}`}
            </p>
            <p className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-ink-soft">
              Formules proposées
              <InfoPopover label="Que compte « formules proposées » ?">
                Formules actives, que les clients peuvent réserver, sur toutes les
                formules créées par les batch cookers.
              </InfoPopover>
            </p>
          </div>
        </div>

        <div className="rounded-3xl bg-navy p-5 text-white">
          <p className="flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-terra-soft">
            <Landmark className="h-3.5 w-3.5" aria-hidden /> Avantage fiscal
            <InfoPopover
              label="Comment s'applique le crédit d'impôt ?"
              className="ml-auto text-white/80 hover:text-white"
            >
              Le client paie la moitié du prix TTC une fois le crédit d&apos;impôt reçu.
              Le batch cooker fixe le prix TTC.
            </InfoPopover>
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-white/75">
            Service à la personne : crédit d&apos;impôt de{" "}
            <span className="font-bold text-terra-soft tabular-nums">{credit}</span>, calculé
            sur le prix TTC de chaque formule.
          </p>
        </div>
      </section>

      <ChefFormules
        key={String(sansFormule)}
        sansFormule={sansFormule}
        onToutVoir={() => setSansFormule(false)}
      />
    </div>
  );
}
