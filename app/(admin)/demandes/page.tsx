"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, Info, MessageSquareText, RotateCw } from "lucide-react";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import FilterSelect from "@/components/ui/FilterSelect";
import SearchField from "@/components/ui/SearchField";
import EmptyState from "@/components/ui/EmptyState";
import CommissionControl from "@/components/admin/demandes/CommissionControl";
import QuoteCard from "@/components/admin/demandes/QuoteCard";
import TriageTiles from "@/components/admin/demandes/TriageTiles";
import {
  TRIAGES,
  TRIAGE_IDS,
  garde,
  textes,
  triageOf,
  type Filtre,
  type Triage,
} from "@/components/admin/demandes/triage";
import { QUOTE_STATUSES, quoteStatusLabel, useQuotes } from "@/lib/api/quotes";
import { adminErrorMessage } from "@/lib/api/errors";
import { plie } from "@/lib/plats-recherche";

/* ─────────────────────────────────────────────────────────────────────────────
   Les demandes sur-mesure — `GET /admin/quotes`.

   Le client décrit son événement, un batch cooker lui propose son prix, le
   client accepte et la prestation est créée. La console intervient à deux
   endroits : confier la demande à un batch cooker quand elle n'en a pas, et
   chiffrer au nom du batch cooker affecté.

   La page se lit de haut en bas : où en est la file (les quatre étapes, qui
   filtrent), puis chaque demande avec, à droite, ce qu'il reste à faire.
   ───────────────────────────────────────────────────────────────────────────── */

/* L'en-tête, les quatre étapes, les filtres, puis des cartes : la page chargée. */
function CartesSkeleton() {
  return (
    <SkeletonGroup className="space-y-4">
      {[0, 1, 2].map((i) => (
        <div key={i} className="card grid gap-6 p-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:p-6">
          <div className="space-y-3">
            <Skeleton className="h-3 w-48" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-16" />
            <Skeleton className="h-14" />
          </div>
          <Skeleton className="h-44 rounded-lg" />
        </div>
      ))}
    </SkeletonGroup>
  );
}

function DemandesSkeleton() {
  return (
    <SkeletonGroup className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-[52px] w-56 rounded-[10px]" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[84px] rounded-[10px]" />
        ))}
      </div>
      <Skeleton className="h-10" />
      <CartesSkeleton />
    </SkeletonGroup>
  );
}

export default function DemandesPage() {
  // `useSearchParams` impose une frontière Suspense au rendu statique.
  return (
    <Suspense fallback={<DemandesSkeleton />}>
      <DemandesDepuisLien />
    </Suspense>
  );
}

/** `?filtre=a_attribuer` : la cloche ouvre la file des demandes sans batch cooker. */
function DemandesDepuisLien() {
  const demande = useSearchParams().get("filtre") as Triage | null;
  const depart: Filtre = demande && TRIAGE_IDS.has(demande) ? demande : "all";
  return <Demandes key={depart} depart={depart} />;
}

function Demandes({ depart }: { depart: Filtre }) {
  const quotes = useQuotes();
  /** `?d=<id>` : la demande que l'email « un batch cooker est à attribuer » désigne. */
  const pointee = useSearchParams().get("d");
  const [filtre, setFiltre] = useState<Filtre>(depart);
  const [recherche, setRecherche] = useState("");

  const toutes = quotes.data ?? [];
  // Chaque mot compte : « paul nice » trouve la demande de Paul à Nice.
  const mots = plie(recherche).split(" ").filter(Boolean);
  const trouvees = toutes.filter((q) => {
    const t = textes(q);
    return mots.every((mot) => t.includes(mot));
  });
  const cherche = mots.length > 0;

  // Les étapes comptent toute la file : elles disent où elle en est, recherche ou non.
  const etapes = Object.fromEntries(TRIAGES.map((t) => [t.id, 0])) as Record<Triage, number>;
  for (const q of toutes) {
    const e = triageOf(q);
    if (e) etapes[e] += 1;
  }
  const enAttente = etapes.a_attribuer + etapes.a_chiffrer;

  // Les nombres du sélecteur suivent la recherche : ils disent ce que chaque choix montrera.
  const parEtat = trouvees.reduce<Record<string, number>>((acc, q) => {
    acc[q.status] = (acc[q.status] ?? 0) + 1;
    return acc;
  }, {});

  const filtrees = trouvees
    .filter((q) => garde(q, filtre))
    .sort((a, b) => {
      // La demande pointée d'abord, puis du plus récent au plus ancien.
      if (a.id === pointee) return -1;
      if (b.id === pointee) return 1;
      return (b.createdAt ?? "").localeCompare(a.createdAt ?? "");
    });

  if (quotes.isLoadingError) {
    return (
      <section className="card p-6">
        <p className="flex items-start gap-2 text-sm text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {adminErrorMessage(quotes.error)}
        </p>
        <button onClick={() => quotes.refetch()} className="btn btn-outline btn-sm mt-4">
          <RotateCw className="h-3 w-3" aria-hidden /> Réessayer
        </button>
      </section>
    );
  }

  const etapeActive = TRIAGE_IDS.has(filtre) ? (filtre as Triage) : null;
  const restreint = filtre !== "all" || cherche;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-mid">
          {quotes.isPending ? (
            "Chargement des demandes…"
          ) : (
            <>
              {toutes.length} demande{toutes.length > 1 ? "s" : ""}
              {enAttente > 0 ? (
                <>
                  , dont{" "}
                  <strong className="font-semibold text-ink">
                    {enAttente} attend{enAttente > 1 ? "ent" : ""} l&apos;équipe
                  </strong>
                </>
              ) : (
                " : aucune n’attend l’équipe"
              )}
            </>
          )}
        </p>
        <CommissionControl />
      </div>

      <TriageTiles
        comptes={etapes}
        actif={etapeActive}
        onChange={(t) => setFiltre(t ?? "all")}
        chargement={quotes.isPending}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchField
          value={recherche}
          onChange={setRecherche}
          placeholder="Client, ville, batch cooker, référence…"
          label="Rechercher une demande"
          className="w-full sm:flex-1"
        />
        <FilterSelect<Filtre>
          label="Filtrer les demandes par état"
          value={etapeActive ? "all" : filtre}
          onChange={setFiltre}
          className="w-full sm:w-72"
          options={[
            { id: "all", label: "Tous les états", count: trouvees.length },
            ...QUOTE_STATUSES.map((s) => ({
              id: s,
              label: quoteStatusLabel[s],
              count: parEtat[s] ?? 0,
            })),
          ]}
        />
        {restreint && (
          <button
            type="button"
            onClick={() => {
              setFiltre("all");
              setRecherche("");
            }}
            className="btn btn-ghost min-h-10 self-start text-terra-ink sm:self-auto"
          >
            Tout afficher
          </button>
        )}
      </div>

      {quotes.isPending ? (
        <CartesSkeleton />
      ) : filtrees.length === 0 ? (
        <div className="card">
          <EmptyState
            Icon={MessageSquareText}
            title={
              cherche
                ? "Aucune demande ne correspond"
                : filtre === "all"
                  ? "Aucune demande"
                  : "Aucune demande à cette étape"
            }
            text={
              cherche
                ? "Vérifiez l'orthographe ou changez de filtre."
                : filtre === "all"
                  ? "Les demandes sur-mesure envoyées depuis le site apparaîtront ici."
                  : "Rien à faire ici pour l’instant. « Tout afficher » montre les autres."
            }
          />
        </div>
      ) : (
        <div className="space-y-4">
          {filtrees.map((q) => (
            <QuoteCard key={q.id} quote={q} pointee={q.id === pointee} />
          ))}
        </div>
      )}

      <p className="flex items-start gap-2 text-[13px] leading-relaxed text-ink-soft">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        La console ne clôt pas une demande à la place du client et n’encaisse rien : seule
        l’acceptation du client crée la prestation, et le règlement vient après.
      </p>
    </div>
  );
}
