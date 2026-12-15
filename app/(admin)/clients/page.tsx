"use client";

import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  MapPin,
  Plus,
  RotateCw,
  Rows3,
  Search,
  Users,
} from "lucide-react";
import FilterTabs from "@/components/ui/FilterTabs";
import EmptyState from "@/components/ui/EmptyState";
import Drawer from "@/components/ui/Drawer";
import UserForm from "@/components/admin/UserForm";
import DeleteAccountButton from "@/components/admin/DeleteAccountButton";
import { cn, formatDate, initials } from "@/lib/utils";
import { activityLine, shortDate } from "@/components/admin/clients/activite";
import {
  ArchivedClientCard,
  ArchivedClientRow,
} from "@/components/admin/clients/Archive";
import { useClients } from "@/lib/api/admin";
import { rowToClientView, type ClientView } from "@/lib/api/adapt";
import type { ClientActivityFilter } from "@/lib/api/types";

type Filter = "all" | ClientActivityFilter;
type View = "card" | "table";

/** Placeholder pour un champ non encore fourni par l'API. */
const DASH = "—";

const PAGE_SIZE = 24;

export default function ClientsPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<View>("card");
  const [createOpen, setCreateOpen] = useState(false);

  // La recherche part à l'API 300 ms après la dernière frappe.
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  const { data, isPending, isPlaceholderData, isError, error, refetch } =
    useClients({
      activity: filter === "all" ? undefined : filter,
      search,
      page,
      limit: PAGE_SIZE,
    });

  const clients = useMemo<ClientView[]>(
    () => (data?.data ?? []).map(rowToClientView),
    [data],
  );
  const meta = data?.meta;
  const counts = data?.counts;
  const stat = (n: number | undefined) => (n == null ? DASH : n);

  const changeFilter = (f: Filter) => {
    setFilter(f);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <MiniStat label="Clients" value={stat(counts?.all)} />
        <MiniStat label="Ont déjà réservé" value={stat(counts?.booked)} />
        <MiniStat label="N’ont jamais réservé" value={stat(counts?.never)} />
        <MiniStat
          label="Sans nouvelles depuis 3 mois"
          value={stat(counts?.dormant)}
        />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs<Filter>
          value={filter}
          onChange={changeFilter}
          options={[
            { id: "all", label: "Tous", count: counts?.all },
            { id: "booked", label: "A déjà réservé", count: counts?.booked },
            { id: "never", label: "Jamais réservé", count: counts?.never },
            {
              id: "dormant",
              label: "Sans nouvelles depuis 3 mois",
              count: counts?.dormant,
            },
            { id: "archived", label: "Archivés", count: counts?.archived },
          ]}
        />
        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-60">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nom, e-mail…"
              aria-label="Rechercher un client"
              className="input-base pl-9"
            />
          </div>
          <ViewToggle view={view} onChange={setView} />
          <button
            onClick={() => setCreateOpen(true)}
            className="btn btn-primary shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Client</span>
          </button>
        </div>
      </div>

      {isPending ? (
        <SkeletonGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card h-48 p-4">
              <Skeleton className="h-full rounded-[10px]" />
            </div>
          ))}
        </SkeletonGroup>
      ) : isError ? (
        <div className="card">
          <EmptyState
            Icon={Users}
            title="Chargement impossible"
            text={
              error instanceof Error
                ? error.message
                : "Impossible de récupérer les clients pour le moment."
            }
          />
          <div className="flex justify-center pb-5">
            <button onClick={() => refetch()} className="btn btn-navy">
              <RotateCw className="h-4 w-4" /> Réessayer
            </button>
          </div>
        </div>
      ) : clients.length === 0 ? (
        <div className="card">
          <EmptyState
            Icon={Users}
            title="Aucun client"
            text={
              search
                ? "Aucun client ne correspond à cette recherche."
                : filter === "all"
                  ? "Aucun client inscrit pour le moment."
                  : filter === "archived"
                    ? "Aucun compte supprimé."
                    : "Aucun client dans cette catégorie."
            }
          />
        </div>
      ) : (
        <div
          className={cn(
            "space-y-4 transition-opacity",
            isPlaceholderData && "opacity-60",
          )}
          aria-busy={isPlaceholderData}
        >
          {view === "card" ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {clients.map((c) =>
                c.archived ? (
                  <ArchivedClientCard key={c.userId} c={c} />
                ) : c.id === null ? (
                  <AccountOnly
                    key={c.userId}
                    card
                    c={c}
                    className="card h-full p-5"
                  />
                ) : (
                  <Link
                    key={c.userId}
                    href={`/clients/${c.id}`}
                    className="card card-hover flex h-full flex-col p-5"
                  >
                    <CardBody c={c} />
                    <div className="mt-auto flex items-center justify-between border-t border-[rgba(0,35,75,0.06)] pt-3">
                      <span className="text-xs text-ink-soft">
                        {c.createdAt
                          ? `Inscrit le ${formatDate(c.createdAt)}`
                          : "Profil client"}
                      </span>
                      <ArrowRight className="h-4 w-4 text-terra" />
                    </div>
                  </Link>
                ),
              )}
            </div>
          ) : (
            <div className="card overflow-hidden">
              <div
                className={cn(
                  "hidden gap-4 border-b border-[rgba(0,35,75,0.07)] bg-cream-soft px-5 py-3 text-xs uppercase tracking-[0.14em] text-ink-soft lg:grid",
                  TABLE_COLS,
                )}
              >
                <span>Client</span>
                <span>Ville</span>
                <span>Sessions</span>
                <span>Dernière session</span>
                <span>Inscrit le</span>
                <span />
              </div>
              <ul className="divide-y divide-[rgba(0,35,75,0.06)]">
                {clients.map((c) => (
                  <li key={c.userId}>
                    {c.archived ? (
                      <ArchivedClientRow c={c} cols={TABLE_COLS} />
                    ) : c.id === null ? (
                      <AccountOnly c={c} className="px-5 py-3.5" />
                    ) : (
                      <Link
                        href={`/clients/${c.id}`}
                        className={cn(
                          "grid grid-cols-1 items-center gap-2 px-5 py-3.5 transition-colors hover:bg-cream-soft lg:gap-4",
                          TABLE_COLS,
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-xs font-bold text-white">
                            {initials(c.name)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-navy">
                              {c.name}
                            </p>
                            <ActivityText c={c} fallback={c.email || undefined} />
                          </div>
                        </div>
                        <p className="flex items-center gap-1 text-xs text-ink-mid">
                          <MapPin className="h-3 w-3 text-ink-soft" />
                          {c.city ?? DASH}
                        </p>
                        <p className="text-sm font-semibold text-navy tabular-nums">
                          {c.sessionsCount ?? DASH}
                          <span className="ml-1 text-xs font-normal text-ink-soft lg:hidden">
                            sessions
                          </span>
                        </p>
                        <p className="text-sm text-ink-mid">
                          {c.lastSessionAt ? shortDate(c.lastSessionAt) : DASH}
                        </p>
                        <p className="text-sm text-ink-mid">
                          {c.createdAt ? shortDate(c.createdAt) : DASH}
                        </p>
                        <ArrowRight className="hidden h-4 w-4 text-terra lg:block" />
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {meta && meta.total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-ink-soft tabular-nums">
                Clients {(meta.page - 1) * meta.limit + 1} à{" "}
                {Math.min(meta.page * meta.limit, meta.total)} sur {meta.total}
              </p>
              {meta.totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={!meta.hasPreviousPage || isPlaceholderData}
                    className="btn btn-outline btn-sm disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3 w-3" aria-hidden /> Précédent
                  </button>
                  <button
                    onClick={() => setPage((p) => p + 1)}
                    disabled={!meta.hasNextPage || isPlaceholderData}
                    className="btn btn-outline btn-sm disabled:opacity-40"
                  >
                    Suivant <ChevronRight className="h-3 w-3" aria-hidden />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <Drawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        eyebrow="Comptes & accès"
        title="Nouveau compte"
      >
        <p className="mb-5 text-xs leading-relaxed text-ink-mid">
          Le compte est créé dans Clerk et en base. Il rejoindra ce fichier
          clients après sa première connexion à l&apos;espace client.
        </p>
        <UserForm onCancel={() => setCreateOpen(false)} />
      </Drawer>
    </div>
  );
}

const TABLE_COLS = "lg:grid-cols-[1.8fr_0.8fr_0.6fr_0.9fr_0.9fr_auto]";

/** Ligne de faits sous le nom ; seule l'alerte « sans nouvelles » est colorée. */
function ActivityText({ c, fallback }: { c: ClientView; fallback?: string }) {
  const line = activityLine(c);
  if (!line) {
    return fallback ? (
      <p className="truncate text-xs text-ink-soft">{fallback}</p>
    ) : null;
  }
  return (
    <p
      className={cn(
        "truncate text-xs",
        line.relance ? "font-semibold text-terra-ink" : "text-ink-soft",
      )}
    >
      {line.text}
    </p>
  );
}

/** Haut d'une carte : identité, faits, cases et régimes. */
function CardBody({ c }: { c: ClientView }) {
  return (
    <div className="pb-4">
      <div className="flex items-start gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-sm font-bold text-white">
          {initials(c.name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base font-bold text-navy">
            {c.name}
          </p>
          <p className="flex items-center gap-1 truncate text-xs text-ink-soft">
            <MapPin className="h-3 w-3 shrink-0" />
            {c.city ?? (c.email || DASH)}
          </p>
        </div>
      </div>

      <div className="mt-3 min-h-4">
        <ActivityText c={c} />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-cream-soft p-3 text-center">
        <Cell label="Sessions" value={c.sessionsCount ?? DASH} />
        <Cell
          label="Dernière session"
          value={c.lastSessionAt ? shortDate(c.lastSessionAt) : DASH}
        />
        <Cell
          label="Foyer"
          value={c.householdSize != null ? `${c.householdSize}` : DASH}
        />
      </div>

      {c.dietaryPreferences.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {c.dietaryPreferences.map((d) => (
            <span
              key={d}
              className="rounded-full bg-teal-pale px-2 py-0.5 text-xs font-medium text-teal"
            >
              {d}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Un compte sans profil client (il n'a pas encore enregistré ses goûts) : la
 * fiche `/clients/{id}` se charge par id de **profil**, il n'y en a donc pas à
 * ouvrir. La ligne reste visible, et le compte peut être supprimé d'ici.
 */
function AccountOnly({
  c,
  className,
  card = false,
}: {
  c: ClientView;
  className: string;
  /** Vue cartes : même squelette qu'une fiche client, sans lien. */
  card?: boolean;
}) {
  if (card) {
    return (
      <div className={cn("flex flex-col", className)}>
        <div className="flex items-start gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-sm font-bold text-white">
            {initials(c.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-base font-bold text-navy">
              {c.name}
            </p>
            <p className="flex items-center gap-1 truncate text-xs text-ink-soft">
              <MapPin className="h-3 w-3 shrink-0" />
              {c.city ?? (c.email || DASH)}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-cream-soft p-3 text-center">
          <Cell label="Sessions" value={c.sessionsCount ?? DASH} />
          <Cell
            label="Dernière session"
            value={c.lastSessionAt ? shortDate(c.lastSessionAt) : DASH}
          />
          <Cell label="Foyer" value={DASH} />
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(0,35,75,0.06)] pt-3">
          <span className="text-xs text-ink-soft">Profil non renseigné</span>
          <DeleteAccountButton
            userId={c.userId}
            nom={c.name || c.email}
            role="client"
            retourVers="/clients"
          />
        </div>
      </div>
    );
  }
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-xs font-bold text-white">
        {initials(c.name)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-navy">{c.name}</p>
        <p className="truncate text-xs text-ink-soft">{c.email}</p>
        <p className="text-xs text-ink-soft">
          Profil non renseigné : pas de fiche à ouvrir.
        </p>
      </div>
      <DeleteAccountButton
        userId={c.userId}
        nom={c.name || c.email}
        role="client"
        retourVers="/clients"
      />
    </div>
  );
}

function ViewToggle({
  view,
  onChange,
}: {
  view: View;
  onChange: (v: View) => void;
}) {
  return (
    <div className="flex shrink-0 items-center rounded-full border border-[rgba(0,35,75,0.13)] bg-paper p-0.5">
      {(
        [
          { id: "card", Icon: LayoutGrid, label: "Cartes" },
          { id: "table", Icon: Rows3, label: "Tableau" },
        ] as const
      ).map(({ id, Icon, label }) => (
        <button
          key={id}
          type="button"
          aria-label={label}
          title={label}
          onClick={() => onChange(id)}
          className={cn(
            "hit flex h-8 w-8 items-center justify-center rounded-full transition-colors",
            view === id
              ? "bg-navy text-white"
              : "text-ink-soft hover:text-navy",
          )}
        >
          <Icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="font-display text-sm font-bold text-navy">{value}</p>
      <p className="text-xs uppercase tracking-wide text-ink-soft">
        {label}
      </p>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card p-4">
      <p className="font-display text-2xl font-bold text-navy">{value}</p>
      <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink-soft">
        {label}
      </p>
    </div>
  );
}
