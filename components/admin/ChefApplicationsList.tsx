"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  createColumnHelper,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from "@tanstack/react-table";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Search,
  UserPlus,
  Users,
} from "lucide-react";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import FilterSelect from "@/components/ui/FilterSelect";
import InfoPopover from "@/components/ui/InfoPopover";
import ChefApplicationForm from "@/components/admin/ChefApplicationForm";
import Drawer from "@/components/ui/Drawer";
import EmptyState from "@/components/ui/EmptyState";
import { SkeletonRows } from "@/components/ui/Skeleton";
import { DataTable } from "@/components/ui/DataTable";
import { cn, formatDate, initials, timeAgo } from "@/lib/utils";
import { useChefApplicationCounts, useChefApplications } from "@/lib/api/admin";
import type { ChefApplicationRow, ChefApplicationStatus } from "@/lib/api/types";

/* ─────────────────────────────────────────────────────────────────────────────
   File d'attente des candidatures batch cooker — `GET /admin/chef-applications`.

   Une candidature approuvée en sort : la personne est un batch cooker, suivie
   dans l'onglet Batch cookers (MajorD, 12/12). La file ne garde que ce qui est
   en cours ou refusé.

   L'API trie la plus vieille d'abord et porte elle-même les filtres (statut,
   pièces en attente, recherche) et la pagination : on les lui laisse plutôt
   que de filtrer une page déjà découpée, ce qui mentirait sur les totaux. Le
   tri par colonne, lui, réordonne la page affichée.
   ───────────────────────────────────────────────────────────────────────────── */

const STATUS_LABEL: Record<ChefApplicationStatus, string> = {
  submitted: "À instruire",
  "changes-requested": "Compléments demandés",
  approved: "Approuvée",
  rejected: "Refusée",
};

const STATUS_TONE: Record<ChefApplicationStatus, BadgeTone> = {
  submitted: "info",
  "changes-requested": "warning",
  approved: "success",
  rejected: "danger",
};

/** Un seul filtre déroulant, comme sur Réservations. Les pièces à vérifier en font partie. */
type Filtre = "all" | "submitted" | "changes-requested" | "rejected" | "pending-documents";

/** Le choix du filtre, traduit en paramètres de l'API. */
const QUERY: Record<Filtre, { status?: ChefApplicationStatus; hasPendingDocuments?: true }> = {
  all: {},
  submitted: { status: "submitted" },
  "changes-requested": { status: "changes-requested" },
  rejected: { status: "rejected" },
  "pending-documents": { hasPendingDocuments: true },
};

/** « il y a 3 h » ; « Jamais » si le lien n'a pas été ouvert ; « — » si Clerk n'a pas répondu. */
function LastSeen({ at }: { at: string | null | undefined }) {
  if (at === undefined) return <span className="text-ink-soft">—</span>;
  if (at === null) return <span className="text-ink-soft">Jamais</span>;
  return (
    <time dateTime={at} title={formatDate(at)} className="text-ink-mid">
      {timeAgo(at)}
    </time>
  );
}

const column = createColumnHelper<ChefApplicationRow>();

const COLUMNS = [
  column.accessor("reference", {
    header: "Référence",
    // Une référence est un identifiant, pas une destination : l'ouverture se
    // fait par le nom ou par le bouton de fin de ligne.
    cell: (c) => (
      <span className="font-mono text-[12px] font-semibold text-navy">{c.getValue()}</span>
    ),
  }),
  column.accessor("name", {
    header: "Candidat",
    cell: (c) => (
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white"
        >
          {initials(c.getValue())}
        </span>
        <Link
          href={`/candidatures/${c.row.original.id}`}
          className="truncate font-semibold text-navy hover:text-terra-ink"
        >
          {c.getValue()}
        </Link>
      </div>
    ),
  }),
  column.accessor("city", {
    header: "Ville",
    cell: (c) => <span className="text-ink-mid">{c.getValue() || "—"}</span>,
  }),
  column.accessor("status", {
    header: "Statut",
    cell: (c) => {
      const s = c.getValue();
      return (
        <div className="flex items-center gap-2">
          <Badge tone={STATUS_TONE[s]}>{STATUS_LABEL[s]}</Badge>
          {c.row.original.reactivatedPendingReview && (
            <span className="whitespace-nowrap text-xs text-terra-ink">rouverte</span>
          )}
        </div>
      );
    },
  }),
  column.accessor("pendingDocuments", {
    header: "Pièces en attente",
    cell: (c) => {
      const n = c.getValue();
      return n > 0 ? (
        <span className="font-semibold text-terra-ink">{n}</span>
      ) : (
        <span className="text-ink-soft">—</span>
      );
    },
  }),
  column.accessor((r) => r.lastSeenAt, {
    id: "lastSeenAt",
    header: "Dernière connexion",
    meta: {
      info: (
        <InfoPopover label="À propos de la dernière connexion">
          La dernière fois que la personne a utilisé son compte (site ou espace
          batch cooker). « Jamais » : elle n&apos;a pas encore ouvert le lien de
          connexion reçu par e-mail.
        </InfoPopover>
      ),
    },
    // Jamais connecté avant les plus anciens, inconnu tout au bout.
    sortingFn: (a, b) => {
      const t = (v: string | null | undefined) =>
        v === undefined ? -2 : v === null ? -1 : new Date(v).getTime();
      return t(a.original.lastSeenAt) - t(b.original.lastSeenAt);
    },
    cell: (c) => (
      <span className="whitespace-nowrap">
        <LastSeen at={c.getValue()} />
      </span>
    ),
  }),
  column.accessor("submittedAt", {
    header: "Déposée le",
    cell: (c) => (
      <span className="whitespace-nowrap text-ink-soft tabular-nums">
        {c.getValue() ? formatDate(c.getValue()) : "—"}
      </span>
    ),
  }),
  column.display({
    id: "open",
    header: "",
    cell: (c) => (
      <div className="flex justify-end">
        <Link
          href={`/candidatures/${c.row.original.id}`}
          className="btn btn-outline btn-sm whitespace-nowrap"
        >
          Voir le dossier
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    ),
    meta: { width: "1%" },
  }),
];

export default function ChefApplicationsList() {
  const [filtre, setFiltre] = useState<Filtre>("all");
  const [opening, setOpening] = useState(false);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [sorting, setSorting] = useState<SortingState>([]);

  const { data, isPending, isLoadingError, error, refetch, isFetching } =
    useChefApplications({
      page,
      limit: 20,
      ...QUERY[filtre],
      q: q || undefined,
    });
  const { data: counts } = useChefApplicationCounts();

  const rows = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;

  const table = useReactTable({
    data: rows,
    columns: COLUMNS,
    state: { sorting },
    onSortingChange: setSorting,
    getRowId: (r) => r.id,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    // Filtres et pagination sont portés par l'API.
    manualPagination: true,
    manualFiltering: true,
  });

  /** Tout changement de critère ramène à la première page. */
  const change = <T,>(setter: (v: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-2xl text-sm leading-relaxed text-ink-mid">
          Les dossiers en cours d&apos;instruction, le plus ancien en tête. Une
          candidature approuvée passe dans l&apos;onglet Batch cookers. Un dossier
          n&apos;est approuvable qu&apos;une fois la pièce d&apos;identité et le
          justificatif d&apos;immatriculation validés.
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="btn btn-outline btn-sm"
          >
            <RotateCw className={cn("h-3.5 w-3.5", isFetching && "animate-spin")} />
            Actualiser
          </button>
          <button onClick={() => setOpening(true)} className="btn btn-primary btn-sm">
            <UserPlus className="h-3.5 w-3.5" />
            Ouvrir une candidature
          </button>
        </div>
      </div>

      <Drawer
        open={opening}
        onClose={() => setOpening(false)}
        eyebrow="Batch cookers"
        title="Ouvrir une candidature"
      >
        {/* Démonté à la fermeture : la fiche repart vide à la prochaine ouverture. */}
        {opening && <ChefApplicationForm onCancel={() => setOpening(false)} />}
      </Drawer>

      {/* ── Filtres ────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-3 border-b border-[rgba(0,35,75,0.1)] pb-4">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input
            value={q}
            onChange={(e) => change(setQ)(e.target.value)}
            placeholder="Nom, email, ville, référence…"
            aria-label="Rechercher une candidature"
            className="input-base pl-9"
          />
        </div>

        <FilterSelect<Filtre>
          label="Filtrer par statut"
          value={filtre}
          onChange={change(setFiltre)}
          className="w-72"
          options={[
            { id: "all", label: "Tous les statuts", count: counts?.all },
            { id: "submitted", label: "À instruire", count: counts?.submitted },
            {
              id: "changes-requested",
              label: "Compléments demandés",
              count: counts?.changesRequested,
            },
            { id: "rejected", label: "Refusées", count: counts?.rejected },
            {
              id: "pending-documents",
              label: "Pièces à vérifier",
              count: counts?.pendingDocuments,
            },
          ]}
        />
      </div>

      {/* ── Liste ──────────────────────────────────────────────────────── */}
      <section>
        <p className="mb-3 text-xs text-ink-soft tabular-nums" aria-live="polite">
          {isPending
            ? "Chargement…"
            : meta
              ? `${meta.total} candidature${meta.total > 1 ? "s" : ""}`
              : ""}
        </p>

        {isPending ? (
          <SkeletonRows count={4} />
        ) : isLoadingError ? (
          <div className="rounded-lg bg-paper py-10">
            <EmptyState
              Icon={Users}
              title="Chargement impossible"
              text={
                error instanceof Error
                  ? error.message
                  : "Les candidatures n'ont pas pu être chargées."
              }
            />
            <div className="flex justify-center">
              <button onClick={() => refetch()} className="btn btn-navy">
                <RotateCw className="h-4 w-4" /> Réessayer
              </button>
            </div>
          </div>
        ) : rows.length === 0 ? (
          <div className="rounded-lg bg-paper px-6 py-12 text-center">
            <p className="text-sm text-ink-mid">
              {q || filtre !== "all"
                ? "Aucune candidature ne correspond à ces critères."
                : "Aucune candidature pour l’instant."}
            </p>
            {(q || filtre !== "all") && (
              <button
                onClick={() => {
                  setQ("");
                  setFiltre("all");
                  setPage(1);
                }}
                className="btn btn-outline btn-sm mt-4"
              >
                Effacer les filtres
              </button>
            )}
          </div>
        ) : (
          <>
            <DataTable table={table} />
            {meta && meta.totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(0,35,75,0.1)] bg-paper px-4 py-3">
                <p className="text-xs text-ink-soft tabular-nums">
                  Page {meta.page} sur {meta.totalPages} · {meta.total} dossiers
                </p>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={!meta.hasPreviousPage || isFetching}
                    aria-label="Page précédente"
                    className="hit flex h-7 w-7 items-center justify-center rounded-md border border-[rgba(0,35,75,0.18)] text-navy transition-colors hover:bg-cream-soft disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setPage((p) => p + 1)}
                    disabled={!meta.hasNextPage || isFetching}
                    aria-label="Page suivante"
                    className="hit flex h-7 w-7 items-center justify-center rounded-md border border-[rgba(0,35,75,0.18)] text-navy transition-colors hover:bg-cream-soft disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
