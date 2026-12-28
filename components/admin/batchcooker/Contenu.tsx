"use client";

import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarRange,
  ClipboardList,
  LayoutList,
  RotateCw,
  UtensilsCrossed,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/utils";
import { centimes } from "@/lib/api/money";
import { countryLabel } from "@/lib/countries";
import { moderatedLabel, moderatedTone } from "@/lib/catalog-labels";
import { useChefShowcase } from "@/lib/api/admin";
import { bookingPortions, bookingStatusText, useBookings } from "@/lib/api/bookings";
import { useChefDishes, useChefMenus, type ReviewItem } from "@/lib/api/moderation";
import { adminErrorMessage } from "@/lib/api/errors";

/* ── Plats et menus ────────────────────────────────────────────────────────── */

export function Contenu({
  chefProfileId,
  genre,
}: {
  chefProfileId: string;
  genre: "dish" | "menu";
}) {
  const plats = useChefDishes(genre === "dish" ? chefProfileId : undefined);
  const menus = useChefMenus(genre === "menu" ? chefProfileId : undefined);
  const q = genre === "dish" ? plats : menus;
  const items: ReviewItem[] = q.data ?? [];
  const mot = genre === "dish" ? "plat" : "menu";

  if (q.isLoadingError) {
    return (
      <section className="card p-6">
        <p className="flex items-start gap-2 text-sm text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {adminErrorMessage(q.error)}
        </p>
      </section>
    );
  }

  if (q.isPending) {
    return (
      <SkeletonGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="card h-48 p-4">
            <Skeleton className="h-full rounded-[10px]" />
          </div>
        ))}
      </SkeletonGroup>
    );
  }

  if (items.length === 0) {
    return (
      <div className="card">
        <EmptyState
          Icon={genre === "dish" ? UtensilsCrossed : LayoutList}
          title={`Aucun ${mot}`}
          text={`Ce batch cooker n'a écrit aucun ${mot} pour l'instant.`}
        />
      </div>
    );
  }

  return (
    <>
      <p className="text-sm text-ink-mid">
        {items.length} {mot}
        {items.length > 1 ? "s" : ""}, brouillons et suspendus compris.
      </p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => (
          <article key={it.id} className="card overflow-hidden">
            {it.imageUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={it.imageUrl}
                alt=""
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] w-full items-center justify-center bg-cream-deep text-ink-soft">
                {genre === "dish" ? (
                  <UtensilsCrossed className="h-7 w-7" />
                ) : (
                  <LayoutList className="h-7 w-7" />
                )}
              </div>
            )}
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="min-w-0 text-sm font-semibold leading-snug text-navy">
                  {it.name}
                </h3>
                <Badge tone={moderatedTone[it.status]} dot>
                  {moderatedLabel[it.status]}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-ink-soft">
                {[
                  countryLabel(it.country),
                  it.prepMinutes ? `${it.prepMinutes} min` : null,
                  it.dishCount != null ? `${it.dishCount} plats` : null,
                ]
                  .filter(Boolean)
                  .join(" · ") || "—"}
              </p>
              {!it.allergensNone &&
                it.allergens.length === 0 &&
                it.customAllergens.length === 0 &&
                genre === "dish" && (
                  <p className="mt-2 text-[12px] leading-relaxed text-[#8A6212]">
                    Allergènes non déclarés.
                  </p>
                )}
            </div>
          </article>
        ))}
      </div>
      <Link href="/moderation" className="btn btn-outline btn-sm mt-4">
        Modérer ce contenu
      </Link>
    </>
  );
}

/* ── Vitrine ───────────────────────────────────────────────────────────────── */

export function Vitrine({ chefProfileId }: { chefProfileId: string }) {
  const q = useChefShowcase(chefProfileId);
  const semaines = q.data ?? [];

  if (q.isPending) {
    return (
      <SkeletonGroup>
        <div className="card h-48 p-4">
          <Skeleton className="h-full rounded-[10px]" />
        </div>
      </SkeletonGroup>
    );
  }

  if (q.isLoadingError) {
    return (
      <section className="card p-5">
        <p className="text-sm leading-relaxed text-ink-mid">
          Sa vitrine publique n&apos;est pas lisible. C&apos;est normal tant
          qu&apos;il n&apos;est pas en ligne : on n&apos;y voit que ce
          qu&apos;un client verrait.
        </p>
      </section>
    );
  }

  if (semaines.length === 0) {
    return (
      <div className="card">
        <EmptyState
          Icon={CalendarRange}
          title="Aucune semaine programmée"
          text="Il n'a pas encore choisi quel menu montrer, semaine par semaine."
        />
      </div>
    );
  }

  return (
    <>
      <p className="text-sm text-ink-mid">
        Ce qu&apos;un client voit sur sa page, semaine par semaine. Une semaine
        sans menu publié reste vide.
      </p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {semaines.map((s, i) => (
          <li key={s.weekStart ?? i} className="card p-4">
            <p className="text-xs uppercase tracking-[0.16em] text-terra-ink tabular-nums">
              {s.weekStart ? formatDate(s.weekStart) : `Semaine ${i + 1}`}
            </p>
            {s.menu ? (
              <>
                <p className="mt-1 text-sm font-semibold leading-snug text-navy">
                  {s.menu.title}
                </p>
                {s.menu.status && (
                  <p className="mt-1 text-xs text-ink-soft">{s.menu.status}</p>
                )}
              </>
            ) : (
              <p className="mt-1 text-[13px] text-ink-soft">Rien de programmé.</p>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

/* ── Prestations ───────────────────────────────────────────────────────────── */

/**
 * Ses prestations, reconstituées.
 *
 * Il fallait autrefois lire la base entière et la filtrer ici, faute de route
 * « les réservations de ce batch cooker ». Depuis le 16/10,
 * `GET /admin/bookings?chefId=` fait le tri côté serveur et pagine : le
 * décompte est exact, et la page ne charge plus que ce qu'elle montre.
 */
export function Prestations({ chefProfileId }: { chefProfileId: string }) {
  const q = useBookings({ chefId: chefProfileId, limit: 50 });
  const siennes = q.data?.data ?? [];
  const total = q.data?.meta?.total ?? siennes.length;

  if (q.isPending) {
    return (
      <SkeletonGroup className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="card h-20 p-4">
            <Skeleton className="h-full rounded-[10px]" />
          </div>
        ))}
      </SkeletonGroup>
    );
  }

  if (q.isLoadingError) {
    return (
      <section className="card p-5">
        <p className="flex items-start gap-2 text-sm text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {adminErrorMessage(q.error)}
        </p>
        <button onClick={() => q.refetch()} className="btn btn-outline btn-sm mt-4">
          <RotateCw className="h-3 w-3" /> Réessayer
        </button>
      </section>
    );
  }

  if (siennes.length === 0) {
    return (
      <div className="card">
        <EmptyState
          Icon={ClipboardList}
          title="Aucune prestation"
          text="Il n'a encore été réservé par personne. Pour l'être, il lui faut des horaires de travail posés dans son agenda."
        />
      </div>
    );
  }

  return (
    <>
      <p className="text-sm text-ink-mid">
        {total} prestation{total > 1 ? "s" : ""}, de la plus récente à la plus
        ancienne.
      </p>
      {total > siennes.length && (
        <p className="mt-0.5 text-[12px] leading-relaxed text-ink-soft">
          Les {siennes.length} premières sont affichées.
        </p>
      )}

      <ul className="mt-3 space-y-2">
        {siennes.map((b) => (
          <li
            key={b.id}
            className="card flex flex-wrap items-center justify-between gap-x-5 gap-y-2 p-4"
          >
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="text-sm font-semibold text-navy">
                  {b.client?.name ?? "Client non nommé"}
                </span>
                {b.status && <Badge tone="navy">{bookingStatusText(b.status)}</Badge>}
              </p>
              <p className="mt-0.5 tabular-nums text-xs text-ink-soft">
                {[
                  b.startsAt ? formatDate(b.startsAt) : null,
                  b.timeSlot,
                  b.city,
                  bookingPortions(b) > 0 ? `${bookingPortions(b)} portions` : null,
                  b.reference,
                ]
                  .filter(Boolean)
                  .join(" · ") || "—"}
              </p>
            </div>
            {b.priceCents != null && (
              <p className="font-display text-base font-bold text-navy tabular-nums">
                {centimes(b.priceCents)}
              </p>
            )}
          </li>
        ))}
      </ul>

      <Link href="/reservations" className="btn btn-outline btn-sm mt-4">
        Toutes les réservations
      </Link>
    </>
  );
}
