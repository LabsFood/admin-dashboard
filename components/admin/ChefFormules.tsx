"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ChevronDown, RotateCw } from "lucide-react";
import Badge from "@/components/ui/Badge";
import FilterSelect from "@/components/ui/FilterSelect";
import SearchField from "@/components/ui/SearchField";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { adminErrorMessage } from "@/lib/api/errors";
import { useChefFormules, type ChefFormule } from "@/lib/api/formules";
import { TAX_CREDIT_BPS } from "@/lib/api/quotes";
import { compte } from "@/lib/lot";
import { plie } from "@/lib/plats-recherche";
import { cn, euros, initials } from "@/lib/utils";

/* ─────────────────────────────────────────────────────────────────────────────
   Les formules des batch cookers — une ligne par batch cooker, qui s'ouvre sur
   ses formules (retour du client du 03/12).

   Ce que chacun vend lui-même : une durée et un prix, en plus des formules de la
   plateforme. En lecture seule : c'est lui qui les modifie dans son espace.
   ───────────────────────────────────────────────────────────────────────────── */

type Tri = "nom" | "prix" | "reservations";
const TRIS: { id: Tri; label: string }[] = [
  { id: "nom", label: "Nom, de A à Z" },
  { id: "prix", label: "Prix, du plus bas" },
  { id: "reservations", label: "Les plus réservés" },
];

interface Groupe {
  id: string;
  nom: string;
  offres: ChefFormule[];
  min: number;
  max: number;
  reservations: number;
}

/** Les formules de chacun : les actives d'abord, puis de la moins chère à la plus chère. */
function grouper(offres: ChefFormule[]): Groupe[] {
  const parChef = new Map<string, { nom: string; offres: ChefFormule[] }>();
  for (const o of offres) {
    const groupe = parChef.get(o.chef.id) ?? { nom: o.chef.displayName, offres: [] };
    groupe.offres.push(o);
    parChef.set(o.chef.id, groupe);
  }
  return [...parChef.entries()].map(([id, { nom, offres: siennes }]) => {
    // La fourchette dit ce qu'un client peut réserver ; sans formule active, toutes.
    const actives = siennes.filter((o) => o.active);
    const prix = (actives.length > 0 ? actives : siennes).map((o) => o.priceCents);
    return {
      id,
      nom,
      offres: [...siennes].sort(
        (a, b) => Number(b.active) - Number(a.active) || a.priceCents - b.priceCents,
      ),
      min: Math.min(...prix),
      max: Math.max(...prix),
      reservations: siennes.reduce((n, o) => n + o.bookingsCount, 0),
    };
  });
}

const eurosCents = (cents: number) =>
  Number.isInteger(cents / 100)
    ? euros(cents / 100)
    : `${(cents / 100).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

/** 180 → « 3 h », 90 → « 1 h 30 », 45 → « 45 min ». */
function duree(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, "0")}`;
}

/** Une ligne qui s'ouvre : toute la ligne est cliquable, le bouton dit ce qu'elle fera. */
export function EnTeteRepliable({
  id,
  ouvert,
  onToggle,
  className,
  children,
}: {
  id: string;
  ouvert: boolean;
  onToggle: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-expanded={ouvert}
      aria-controls={id}
      onClick={onToggle}
      className={cn("flex w-full items-center gap-4 text-left", className)}
    >
      <span className="min-w-0 flex-1">{children}</span>
      <span className="btn btn-sm btn-outline shrink-0">
        {ouvert ? "Fermer" : "Ouvrir"}
        <ChevronDown className={cn("h-3 w-3", ouvert && "rotate-180")} aria-hidden />
      </span>
    </button>
  );
}

/** Les formules de la plateforme changent rarement : fermées à l'arrivée. */
export function FormulesPlateforme({
  resume,
  children,
}: {
  resume: string;
  children: React.ReactNode;
}) {
  const [ouvert, setOuvert] = useState(false);
  const id = useId();
  return (
    <section className="space-y-4">
      <EnTeteRepliable
        id={id}
        ouvert={ouvert}
        onToggle={() => setOuvert((v) => !v)}
        className="card px-5 py-3"
      >
        <span className="block font-display text-base font-bold text-navy">
          Formules Lab&apos;s Food
        </span>
        <span className="block text-[13px] tabular-nums text-ink-soft">{resume}</span>
      </EnTeteRepliable>
      {ouvert && <div id={id}>{children}</div>}
    </section>
  );
}

export default function ChefFormules() {
  const query = useChefFormules();
  const [recherche, setRecherche] = useState("");
  const [tri, setTri] = useState<Tri>("nom");
  const [ouverts, setOuverts] = useState<ReadonlySet<string>>(new Set());

  const groupes = grouper(query.data ?? []);
  const q = plie(recherche);
  const trouves = groupes
    .filter((g) => !q || plie(g.nom).includes(q) || g.offres.some((o) => plie(o.name).includes(q)))
    .sort((a, b) =>
      tri === "prix"
        ? a.min - b.min
        : tri === "reservations"
          ? b.reservations - a.reservations
          : a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" }),
    );
  const tousOuverts = trouves.length > 0 && trouves.every((g) => ouverts.has(g.id));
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
            Chaque batch cooker fixe les siennes. Elles se modifient depuis son espace, pas
            d&apos;ici.
          </p>
        </div>
        {groupes.length > 0 && (
          <p className="text-[13px] tabular-nums text-ink-soft">
            {compte(groupes.length, "batch cooker")} · {compte(query.data?.length ?? 0, "formule")}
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
      ) : query.isError ? (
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
          Aucun batch cooker n&apos;a encore créé de formule.
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchField
              value={recherche}
              onChange={setRecherche}
              placeholder="Un batch cooker, une formule…"
              label="Rechercher un batch cooker ou une formule"
              className="w-full sm:flex-1"
            />
            <FilterSelect<Tri>
              label="Trier les batch cookers"
              value={tri}
              onChange={setTri}
              options={TRIS}
              className="w-full sm:w-56"
            />
            <button
              type="button"
              onClick={() =>
                setOuverts(tousOuverts ? new Set() : new Set(trouves.map((g) => g.id)))
              }
              className="btn btn-outline shrink-0"
            >
              {tousOuverts ? "Tout fermer" : "Tout ouvrir"}
            </button>
          </div>

          {trouves.length === 0 ? (
            <p className="card p-5 text-sm text-ink-soft">
              Aucun résultat pour « {recherche.trim()} ».
            </p>
          ) : (
            <ul className="space-y-2">
              {trouves.map((g) => (
                <GroupeFormules
                  key={g.id}
                  groupe={g}
                  ouvert={ouverts.has(g.id)}
                  onToggle={() => basculer(g.id)}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

function GroupeFormules({
  groupe: g,
  ouvert,
  onToggle,
}: {
  groupe: Groupe;
  ouvert: boolean;
  onToggle: () => void;
}) {
  const id = useId();
  return (
    <li className="card overflow-hidden">
      <EnTeteRepliable id={id} ouvert={ouvert} onToggle={onToggle} className="px-5 py-3">
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span
            aria-hidden
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-white"
          >
            {initials(g.nom)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-navy">{g.nom}</span>
            <span className="block text-[13px] tabular-nums text-ink-soft">
              {compte(g.offres.length, "formule")} · {compte(g.reservations, "réservation")}
            </span>
          </span>
          <span className="w-full text-[13px] tabular-nums text-ink-mid sm:w-auto">
            {g.min === g.max ? (
              <span className="font-semibold text-navy">{eurosCents(g.min)}</span>
            ) : (
              <>
                de <span className="font-semibold text-navy">{eurosCents(g.min)}</span> à{" "}
                <span className="font-semibold text-navy">{eurosCents(g.max)}</span>
              </>
            )}
          </span>
        </span>
      </EnTeteRepliable>

      {ouvert && (
        <div id={id} className="overflow-x-auto border-t border-[rgba(0,35,75,0.1)]">
          <table className="table">
            <thead>
              <tr>
                <th>Formule</th>
                <th>Durée</th>
                <th>Courses</th>
                <th>Compris</th>
                <th>Réservations</th>
                <th style={{ textAlign: "right" }}>Prix TTC</th>
              </tr>
            </thead>
            <tbody>
              {g.offres.map((o) => (
                <tr key={o.id} className={cn(!o.active && "opacity-60")}>
                  <td className="font-semibold text-navy">
                    <span className="flex flex-wrap items-center gap-2">
                      {o.name}
                      {!o.active && <Badge tone="neutral">Désactivée</Badge>}
                    </span>
                  </td>
                  <td className="whitespace-nowrap text-ink-mid">{duree(o.durationMinutes)}</td>
                  <td className="text-ink-mid">
                    {o.shoppingIncluded
                      ? `Comprises (${eurosCents(o.shoppingFeeCents)})`
                      : "Par le client"}
                  </td>
                  <td className="text-ink-mid">
                    {o.supplements ? (
                      <>
                        {o.supplements.includedPersons} pers., puis{" "}
                        {eurosCents(o.supplements.extraPersonCents)} par personne
                        <span className="block text-ink-soft">
                          {o.supplements.includedPortions == null
                            ? "1 portion par personne"
                            : `${compte(o.supplements.includedPortions, "portion")} par plat, puis ${eurosCents(o.supplements.extraPortionCents)} par portion`}
                        </span>
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="text-ink-mid">{o.bookingsCount}</td>
                  <td className="whitespace-nowrap text-right">
                    <span className="block font-semibold text-navy">
                      {eurosCents(o.priceCents)}
                    </span>
                    <span className="block text-xs text-ink-soft">
                      {eurosCents(
                        Math.round((o.priceCents * (10_000 - TAX_CREDIT_BPS)) / 10_000),
                      )}{" "}
                      après crédit d&apos;impôt
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-[rgba(0,35,75,0.07)] px-4 py-2.5">
            <Link
              href={`/batchcookers/${g.id}`}
              className="text-[13px] font-semibold text-terra-ink underline-offset-2 hover:underline"
            >
              Voir la fiche de {g.nom}
            </Link>
          </p>
        </div>
      )}
    </li>
  );
}
