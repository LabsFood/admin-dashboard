"use client";

import { useState } from "react";
import { AlertTriangle, RotateCw, X } from "lucide-react";
import FilterSelect from "@/components/ui/FilterSelect";
import SearchField from "@/components/ui/SearchField";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { adminErrorMessage } from "@/lib/api/errors";
import { useChefFormules, useFormulesSummary } from "@/lib/api/formules";
import { compte } from "@/lib/lot";
import { plie } from "@/lib/plats-recherche";
import GroupeFormules from "./GroupeFormules";
import Pagination from "./Pagination";
import { grouper, paginer, TRIS, type Tri } from "./outils";

/* ─────────────────────────────────────────────────────────────────────────────
   Les formules des batch cookers — une ligne par batch cooker, cinq par page,
   qui s'ouvre sur ses formules (maquette validée le 08/12).

   Chacun fixe les siennes ; l'équipe peut les corriger, en ajouter ou en
   retirer. `sansFormule` restreint la liste aux batch cookers en ligne qu'aucun
   client ne peut réserver (le chiffre du haut de page).
   ───────────────────────────────────────────────────────────────────────────── */

export default function ChefFormules({
  sansFormule,
  onToutVoir,
}: {
  sansFormule: boolean;
  onToutVoir: () => void;
}) {
  const query = useChefFormules();
  const resume = useFormulesSummary();
  const [recherche, setRecherche] = useState("");
  const [tri, setTri] = useState<Tri>("nom");
  const [page, setPage] = useState(0);
  const [ouverts, setOuverts] = useState<ReadonlySet<string>>(new Set());

  const offres = query.data ?? [];
  const bloques = resume.data?.chefsWithoutActiveOffer ?? [];
  const groupes = grouper(offres, bloques);
  const idsBloques = new Set(bloques.map((c) => c.id));
  // Le taux est le même pour toutes : celui que l'API donne avec chaque formule.
  const vatRateBps = offres.find((o) => o.vatRateBps != null)?.vatRateBps ?? null;

  const q = plie(recherche);
  const trouves = groupes
    .filter((g) => !sansFormule || idsBloques.has(g.id))
    .filter((g) => !q || plie(g.nom).includes(q) || g.offres.some((o) => plie(o.name).includes(q)))
    .sort((a, b) =>
      tri === "prix"
        ? (a.min ?? Infinity) - (b.min ?? Infinity)
        : tri === "reservations"
          ? b.reservations - a.reservations
          : a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" }),
    );
  const vue = paginer(trouves, page);
  const tousOuverts = vue.items.length > 0 && vue.items.every((g) => ouverts.has(g.id));
  const basculer = (id: string) =>
    setOuverts((avant) => {
      const apres = new Set(avant);
      if (!apres.delete(id)) apres.add(id);
      return apres;
    });

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div>
          <h3 className="font-display text-lg font-bold text-navy">Formules des batch cookers</h3>
          <p className="text-[13px] text-ink-mid">
            Chaque batch cooker fixe les siennes. L&apos;équipe peut les corriger, en créer ou
            en retirer : il en est prévenu dans son espace.
          </p>
        </div>
        {groupes.length > 0 && (
          <p className="text-[13px] tabular-nums text-ink-soft">
            {compte(groupes.length, "batch cooker")} · {compte(offres.length, "formule")}
          </p>
        )}
      </div>

      {query.isPending ? (
        <SkeletonGroup className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="card h-[68px] p-4">
              <Skeleton className="h-full rounded-[10px]" />
            </div>
          ))}
        </SkeletonGroup>
      ) : query.isLoadingError ? (
        <div className="card p-5">
          <p className="flex items-start gap-2 text-sm text-danger">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {adminErrorMessage(query.error)}
          </p>
          <button onClick={() => query.refetch()} className="btn btn-outline btn-sm mt-3">
            <RotateCw className="h-3 w-3" aria-hidden /> Réessayer
          </button>
        </div>
      ) : groupes.length === 0 ? (
        <p className="card p-5 text-sm text-ink-soft">
          Aucun batch cooker n&apos;a encore de formule.
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchField
              value={recherche}
              onChange={(v) => {
                setRecherche(v);
                setPage(0);
              }}
              placeholder="Un batch cooker, une formule…"
              label="Rechercher un batch cooker ou une formule"
              className="w-full sm:flex-1"
            />
            <FilterSelect<Tri>
              label="Trier les batch cookers"
              value={tri}
              onChange={(t) => {
                setTri(t);
                setPage(0);
              }}
              options={TRIS}
              className="w-full sm:w-56"
            />
            <button
              type="button"
              onClick={() =>
                setOuverts(tousOuverts ? new Set() : new Set(vue.items.map((g) => g.id)))
              }
              className="btn btn-outline shrink-0"
            >
              {tousOuverts ? "Tout fermer" : "Tout ouvrir"}
            </button>
          </div>

          {sansFormule && (
            <p className="flex flex-wrap items-center gap-2 text-[13px] text-ink-mid">
              Seulement les batch cookers en ligne sans formule active.
              <button type="button" onClick={onToutVoir} className="btn btn-sm btn-ghost">
                <X className="h-3 w-3" aria-hidden /> Tout voir
              </button>
            </p>
          )}

          {trouves.length === 0 ? (
            <p className="card p-5 text-sm text-ink-soft">
              {recherche.trim()
                ? `Aucun résultat pour « ${recherche.trim()} ».`
                : "Aucun batch cooker en ligne sans formule active."}
            </p>
          ) : (
            <>
              <ul className="space-y-2">
                {vue.items.map((g) => (
                  <GroupeFormules
                    key={g.id}
                    groupe={g}
                    ouvert={ouverts.has(g.id)}
                    onToggle={() => basculer(g.id)}
                    vatRateBps={vatRateBps}
                  />
                ))}
              </ul>
              {vue.pages > 1 && (
                <Pagination
                  vue={vue}
                  total={trouves.length}
                  nom="batch cooker"
                  onPage={setPage}
                />
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
