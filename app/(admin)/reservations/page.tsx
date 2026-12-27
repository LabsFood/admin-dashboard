"use client";

import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarRange,
  Check,
  ChefHat,
  Loader2,
  MapPin,
  Repeat,
  RotateCw,
  Search,
  Users,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import FilterTabs from "@/components/ui/FilterTabs";
import FilterSelect from "@/components/ui/FilterSelect";
import InfoPopover from "@/components/ui/InfoPopover";
import Pagination from "@/components/admin/formules/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/utils";
import {
  BOOKING_STATUSES,
  bookingMealNames,
  bookingPortions,
  bookingStatusLabel,
  bookingLabel,
  isBookingOpen,
  REQUEST_LABEL,
  REQUEST_STATES,
  useBookingCounts,
  useBookings,
  type Booking,
  type BookingRequestState,
  type BookingStatus,
  money,
  useBookingSupplements,
  useSetBookingSupplements,
  type BookingSupplements,
} from "@/lib/api/bookings";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import { seriesRhythm } from "@/lib/api/series";
import { useBookingIssues } from "@/lib/api/signalements";
import { Signalements } from "@/components/admin/reservations/Signalements";

/* ─────────────────────────────────────────────────────────────────────────────
   Les réservations — `GET /admin/bookings`.

   La route du 16/10 remplace `GET /bookings`, qui rendait toute la base d'un
   bloc, sans pagination ni filtre, et qui a été supprimée depuis. Elle est
   paginée et filtrée côté serveur, sur toute la base : les deux filtres, la
   recherche et la page partent dans l'URL, et ce qui est compté est exact.

   Deux filtres (MajorD, 08/12) qui se combinent :
   - le statut de la prestation (`status`), de « À régler » à « En litige » ;
   - l'état de la demande (`request`, CGV V1), de « Carte bancaire à
     enregistrer » à « Sans réponse ». Une réservation de l'ancien modèle
     (payer pour confirmer) n'a pas de demande et n'y apparaît jamais.

   « Signalées » (06/12) : les prestations qu'un batch cooker a signalées, et la
   décision de l'équipe. Ce n'est pas un statut : l'onglet a sa propre liste.
   ───────────────────────────────────────────────────────────────────────────── */

type Onglet = "all" | "issues";
type Statut = "all" | BookingStatus;
type Etat = "all" | BookingRequestState;
/** Les reports en attente (17/12) : tous, ou seulement les tardifs (moins de 48 h). */
type Report = "all" | "pending" | "late";
/** Les sessions d'une série, ou les ponctuelles (27/12). */
type Rythme = "all" | "regular" | "single";

/* Autant de réservations par page que l'écran en montre sans défiler (MajorD,
   08/12) : la hauteur d'une carte, son écart, la pagination et la marge du bas. */
const CARTE = 84;
const ECART = 12;
const BAS = 56 + 40;

/** Combien de cartes tiennent entre le haut de la liste et le bas de l'écran. */
function useCartesVisibles(ref: React.RefObject<HTMLElement | null>): number {
  const [n, setN] = useState(5);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Le premier appel arrive après `observe`, puis à chaque redimensionnement.
    const obs = new ResizeObserver(() => {
      const haut = el.getBoundingClientRect().top + window.scrollY;
      const place = window.innerHeight - haut - BAS;
      setN(Math.min(100, Math.max(3, Math.floor((place + ECART) / (CARTE + ECART)))));
    });
    obs.observe(document.documentElement);
    return () => obs.disconnect();
  }, [ref]);
  return n;
}

function useDebounced<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export default function ReservationsPage() {
  const [onglet, setOnglet] = useState<Onglet>("all");
  const [statut, setStatut] = useState<Statut>("all");
  const [etat, setEtat] = useState<Etat>("all");
  const [report, setReport] = useState<Report>("all");
  const [rythme, setRythme] = useState<Rythme>("all");
  const [pagee, setPagee] = useState({ cle: "", page: 1 });
  const [recherche, setRecherche] = useState("");
  const q = useDebounced(recherche.trim(), 300);
  const liste = useRef<HTMLDivElement>(null);
  const PAR_PAGE = useCartesVisibles(liste);
  // Changer de filtre ou de recherche ramène à la première page.
  const cle = `${statut}|${etat}|${report}|${rythme}|${q}|${PAR_PAGE}`;
  const page = pagee.cle === cle ? pagee.page : 1;
  const setPage = (f: (p: number) => number) => setPagee({ cle, page: f(page) });

  const signalees = useBookingIssues("open");
  const comptes = useBookingCounts().data;
  const query = useBookings({
    page,
    limit: PAR_PAGE,
    status: statut === "all" ? undefined : statut,
    request: etat === "all" ? undefined : etat,
    reschedule: report === "all" ? undefined : report,
    series: rythme === "all" ? undefined : rythme,
    q: q.length >= 2 ? q : undefined,
    enabled: onglet === "all",
  });

  const lignes = query.data?.data ?? [];
  const meta = query.data?.meta;
  const total = meta?.total ?? lignes.length;
  const filtre =
    statut !== "all" || etat !== "all" || report !== "all" || rythme !== "all" || q.length >= 2;

  const ouvertes = lignes.filter(isBookingOpen).length;
  const sommePage = lignes.reduce((n, b) => n + (b.amountTtc ?? b.priceCents ?? 0), 0);

  const titreStat = [
    statut !== "all" ? bookingStatusLabel[statut] : null,
    etat !== "all" ? REQUEST_LABEL[etat] : null,
    report === "pending" ? "Report en attente" : report === "late" ? "Report tardif" : null,
    rythme === "regular" ? "Régulières" : rythme === "single" ? "Ponctuelles" : null,
  ]
    .filter(Boolean)
    .join(" · ") || "Réservations";

  if (query.isLoadingError) {
    return (
      <section className="card p-6">
        <p className="flex items-start gap-2 text-sm text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {adminErrorMessage(query.error)}
        </p>
        <button onClick={() => query.refetch()} className="btn btn-outline btn-sm mt-4">
          <RotateCw className="h-3 w-3" aria-hidden /> Réessayer
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3 lg:gap-4">
        <MiniStat
          label={titreStat}
          value={query.isPending ? "…" : total}
        />
        <MiniStat
          label="En cours sur cette page"
          value={query.isPending ? "…" : ouvertes}
        />
        <MiniStat
          label="Montant de la page"
          value={query.isPending ? "…" : (money(sommePage) ?? "—")}
        />
      </div>

      <SupplementsCard />

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <FilterTabs<Onglet>
            value={onglet}
            onChange={setOnglet}
            options={[
              { id: "all", label: "Toutes" },
              {
                id: "issues",
                label: "Signalées",
                count: signalees.data?.counts.open || undefined,
              },
            ]}
          />
          {onglet === "all" && (
            <>
              <span className="mx-1 hidden h-6 w-px bg-[rgba(0,35,75,0.12)] sm:block" aria-hidden />
              <div className="flex items-center gap-1.5">
                <FilterSelect<Statut>
                  label="Filtrer par statut de la prestation"
                  value={statut}
                  onChange={setStatut}
                  className="w-56"
                  options={[
                    { id: "all", label: "Tous les statuts", count: comptes?.total },
                    ...BOOKING_STATUSES.map((s) => ({
                      id: s,
                      label: bookingStatusLabel[s],
                      count: comptes?.status[s],
                    })),
                  ]}
                />
                <InfoPopover label="Que veut dire le statut de la prestation ?">
                  Où en est la prestation : à régler, confirmée, courses, cuisine,
                  réalisée, terminée, annulée ou en litige. Toutes les réservations
                  en ont un.
                </InfoPopover>
              </div>
              <div className="flex items-center gap-1.5">
                <FilterSelect<Etat>
                  label="Filtrer par état de la demande"
                  value={etat}
                  onChange={setEtat}
                  className="w-72"
                  options={[
                    { id: "all", label: "Tous les états de demande" },
                    ...REQUEST_STATES.map((s) => ({
                      id: s,
                      label: REQUEST_LABEL[s],
                      count: comptes?.request[s],
                    })),
                  ]}
                />
                <InfoPopover label="Que veut dire l'état de la demande ?">
                  Quand le client réserve en choisissant son moyen de paiement, sa
                  réservation est d&apos;abord une demande que le batch cooker accepte
                  ou refuse. « Carte bancaire à enregistrer » : le client n&apos;a pas
                  encore enregistré sa carte ; sans carte sous une heure, la demande
                  est abandonnée. Les réservations sans demande n&apos;apparaissent
                  pas dans ce filtre.
                </InfoPopover>
              </div>
              <div className="flex items-center gap-1.5">
                <FilterSelect<Report>
                  label="Filtrer par report en attente"
                  value={report}
                  onChange={setReport}
                  className="w-56"
                  options={[
                    { id: "all", label: "Tous les reports" },
                    { id: "pending", label: "Report en attente" },
                    { id: "late", label: "Report tardif en attente" },
                  ]}
                />
                <InfoPopover label="Que veut dire report tardif ?">
                  Un report proposé par le client ou le batch cooker attend la réponse de
                  l&apos;autre partie. Tardif : proposé à moins de 48 h du début, avec 12 h pour
                  répondre ; ceux-là passent en tête.
                </InfoPopover>
              </div>
              <div className="flex items-center gap-1.5">
                <FilterSelect<Rythme>
                  label="Filtrer par rythme"
                  value={rythme}
                  onChange={setRythme}
                  className="w-72"
                  options={[
                    { id: "all", label: "Régulières et ponctuelles" },
                    { id: "regular", label: "Régulières" },
                    { id: "single", label: "Ponctuelles" },
                  ]}
                />
                <InfoPopover label="Que veut dire régulière ?">
                  Le client garde le même créneau toutes les 1, 2 ou 4 semaines et confirme
                  chaque session.
                </InfoPopover>
              </div>
            </>
          )}
        </div>
        {onglet === "all" && (
          <div className="relative xl:w-64">
            <Search
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
              aria-hidden
            />
            <input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Référence, client, ville…"
              aria-label="Rechercher une réservation"
              className="input-base pl-9"
            />
          </div>
        )}
      </div>

      <div ref={liste}>
      {onglet === "issues" ? (
        <Signalements />
      ) : query.isPending ? (
        <SkeletonGroup className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="card h-20 p-4">
              <Skeleton className="h-full rounded-[10px]" />
            </div>
          ))}
        </SkeletonGroup>
      ) : total === 0 ? (
        <div className="card">
          <EmptyState
            Icon={CalendarRange}
            title={filtre ? "Aucune réservation ne correspond" : "Aucune réservation"}
            text={
              filtre
                ? "Changez de statut, d'état de demande ou de recherche pour voir les autres."
                : "Dès qu'un client réservera un batch cooker, sa prestation apparaîtra ici."
            }
          />
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {lignes.map((b) => (
              <BookingRow key={b.id} booking={b} />
            ))}
          </ul>

          {total > PAR_PAGE && (
            <Pagination
              vue={{
                page: page - 1,
                pages: meta?.totalPages ?? Math.ceil(total / PAR_PAGE),
                debut: (page - 1) * PAR_PAGE + 1,
                fin: Math.min(page * PAR_PAGE, total),
              }}
              total={total}
              nom="réservation"
              onPage={(p) => setPage(() => p + 1)}
            />
          )}
        </>
      )}
      </div>
    </div>
  );
}

function BookingRow({ booking: b }: { booking: Booking }) {
  const plats = bookingMealNames(b);
  const portions = bookingPortions(b);
  const impaye = b.status === "pending" && !b.request;

  return (
    <li>
      <Link
        href={`/reservations/${b.id}`}
        className="card card-hover flex flex-wrap items-center gap-x-5 gap-y-3 p-4"
      >
        <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-cream-deep">
          {b.startsAt ? (
            <>
              <span className="font-display text-sm font-bold text-navy">
                {new Date(b.startsAt).getDate()}
              </span>
              <span className="text-xs uppercase text-ink-soft tabular-nums">
                {new Date(b.startsAt).toLocaleDateString("fr-FR", { month: "short" })}
              </span>
            </>
          ) : (
            <CalendarRange className="h-4 w-4 text-ink-soft" aria-hidden />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="text-sm font-semibold text-navy">
              {b.client?.name ??
                (b.client?.archived ? "Client supprimé" : "Client non nommé")}
            </span>
            {/* Pas d'info-bulle ici : la carte entière est un lien. Elle est sur la fiche. */}
            {b.client?.archived && <Badge tone="neutral">Archivé</Badge>}
            <Badge tone={impaye ? "warning" : isBookingOpen(b) ? "info" : "neutral"} dot>
              {bookingLabel(b)}
            </Badge>
            {b.pendingReschedule && (
              <Badge tone={b.pendingReschedule.kind === "late" ? "danger" : "warning"} dot>
                {b.pendingReschedule.kind === "late" ? "Report tardif" : "Report en attente"}
              </Badge>
            )}
            {b.series && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy">
                <Repeat className="h-3.5 w-3.5" aria-hidden />
                Régulier, {seriesRhythm(b.series)}
              </span>
            )}
            {/* Un conflit d'allergie ouvert : signalé sans dire l'allergie. */}
            {b.allergyCheckReasons?.includes("ALLERGEN_CONFLICT") && (
              <Badge tone="danger" dot>
                Plat à remplacer (allergie)
              </Badge>
            )}
            {/* Réservé en connaissance de cause (29/11) : rien à faire, mais à savoir. */}
            {b.allergyCheckReasons?.includes("ALLERGEN_ACKNOWLEDGED") && (
              <Badge tone="warning" dot>
                Allergène accepté par le client
              </Badge>
            )}
          </p>
          <p className="mt-0.5 truncate font-mono text-xs text-ink-soft">
            {[
              b.reference,
              b.startsAt ? formatDate(b.startsAt) : null,
              b.timeSlot,
              portions > 0 ? `${portions.toLocaleString("fr-FR")} portions` : null,
            ]
              .filter(Boolean)
              .join(" · ") || "—"}
          </p>
          {plats.length > 0 && (
            <p className="mt-1 truncate text-[12px] text-ink-mid">{plats.join(", ")}</p>
          )}
        </div>

        <div className="hidden min-w-0 flex-col items-start text-xs text-ink-soft sm:flex">
          {b.chef?.displayName && (
            <span className="inline-flex items-center gap-1.5">
              <ChefHat className="h-3.5 w-3.5" aria-hidden /> {b.chef.displayName}
            </span>
          )}
          {b.city && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" aria-hidden /> {b.city}
            </span>
          )}
        </div>

        {b.amountTtc != null && (
          <span className="font-display text-sm font-bold text-navy tabular-nums">
            {money(b.amountTtc)}
          </span>
        )}

        <ArrowRight className="h-4 w-4 shrink-0 text-terra" aria-hidden />
      </Link>
    </li>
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

/* ── Les suppléments ───────────────────────────────────────────────────────── */

/**
 * Ce qu'une formule comprend, et ce qui se facture au-delà.
 *
 * Le plat en plus vaut pour tout le réseau. Les personnes sont la règle d'une formule
 * que son batch cooker n'a pas réglée : depuis le 29/11 il fixe, formule par formule,
 * les personnes et les portions comprises et le prix d'une de plus
 * (`GET /service-offers/{id}/price` applique le tout). Les réservations déjà créées
 * gardent leurs montants — changer ces réglages ne récrit pas le passé.
 */
function SupplementsCard() {
  const toast = useToast();
  const reglages = useBookingSupplements();
  const save = useSetBookingSupplements();
  const [editing, setEditing] = useState(false);
  const [brouillon, setBrouillon] = useState<BookingSupplements | null>(null);

  const d = reglages.data;
  const v = brouillon;

  /* Les bornes sont celles du bon sens, pas de l'API : elle revérifie. */
  const valide =
    v != null &&
    Number.isFinite(v.includedPersons) &&
    v.includedPersons >= 1 &&
    v.includedPersons <= 50 &&
    Number.isFinite(v.extraPersonCents) &&
    v.extraPersonCents >= 0 &&
    v.extraPersonCents <= 100_000 &&
    Number.isFinite(v.extraMealCents) &&
    v.extraMealCents >= 0 &&
    v.extraMealCents <= 100_000;

  return (
    <section className="card p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-terra/10 text-terra-deep">
            <Users className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-semibold text-navy">
              Suppléments de réservation
            </p>
            {reglages.isLoadingError ? (
              <p className="text-[12px] text-danger">
                {adminErrorMessage(reglages.error)}
              </p>
            ) : (
              <p className="text-[12px] leading-relaxed text-ink-soft">
                {d
                  ? `${d.includedPersons} personne${d.includedPersons > 1 ? "s" : ""} comprise${d.includedPersons > 1 ? "s" : ""} dans une formule, puis ${money(d.extraPersonCents)} par personne. Chaque plat en plus : ${money(d.extraMealCents)}.`
                  : "Lecture des réglages…"}
              </p>
            )}
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">
              Pour les personnes, vaut tant que le batch cooker n’a pas fixé les
              siennes dans sa formule. Les réservations déjà créées gardent leurs
              montants.
            </p>
          </div>
        </div>

        {!editing && (
          <button
            onClick={() => {
              if (!d) return;
              setBrouillon({
                includedPersons: d.includedPersons,
                extraPersonCents: d.extraPersonCents,
                extraMealCents: d.extraMealCents,
              });
              setEditing(true);
            }}
            disabled={!d}
            className="btn btn-outline btn-sm shrink-0"
          >
            Modifier
          </button>
        )}
      </div>

      {editing && v && (
        <form
          className="hairline mt-4 border-t pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!valide) return;
            save.mutate(
              {
                includedPersons: v.includedPersons,
                extraPersonCents: v.extraPersonCents,
                extraMealCents: v.extraMealCents,
              },
              {
                onSuccess: () => {
                  setEditing(false);
                  toast.success(
                    "Suppléments mis à jour",
                    "Ils s'appliquent aux prochaines réservations.",
                  );
                },
                onError: (error) =>
                  toast.error("Réglages inchangés", adminErrorMessage(error)),
              },
            );
          }}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="field-label">Personnes comprises</span>
              <input
                type="number"
                min={1}
                max={50}
                value={v.includedPersons}
                onChange={(e) =>
                  setBrouillon({ ...v, includedPersons: Number(e.target.value) })
                }
                className="input-base"
                autoFocus
              />
            </label>
            <label className="block">
              <span className="field-label">Par personne en plus (€)</span>
              <input
                type="number"
                min={0}
                step="0.01"
                value={(v.extraPersonCents / 100).toString()}
                onChange={(e) =>
                  setBrouillon({
                    ...v,
                    extraPersonCents: Math.round(Number(e.target.value) * 100),
                  })
                }
                className="input-base"
              />
            </label>
            <label className="block">
              <span className="field-label">Par plat en plus (€)</span>
              <input
                type="number"
                min={0}
                step="0.01"
                value={(v.extraMealCents / 100).toString()}
                onChange={(e) =>
                  setBrouillon({
                    ...v,
                    extraMealCents: Math.round(Number(e.target.value) * 100),
                  })
                }
                className="input-base"
              />
            </label>
          </div>

          <p className="mt-3 rounded-xl bg-cream-soft px-3.5 py-2.5 text-[12px] leading-relaxed text-ink-mid">
            Un client de {v.includedPersons + 2} personnes avec un plat en plus
            paiera{" "}
            <strong className="font-semibold text-navy">
              {money(v.extraPersonCents * 2 + v.extraMealCents)}
            </strong>{" "}
            au-dessus du prix de la formule.
          </p>

          <div className="mt-3 flex gap-2">
            <button
              type="submit"
              disabled={!valide || save.isPending}
              className="btn btn-primary btn-sm"
            >
              {save.isPending ? (
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
              ) : (
                <Check className="h-3 w-3" aria-hidden />
              )}
              Enregistrer
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="btn btn-ghost btn-sm"
            >
              Annuler
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
