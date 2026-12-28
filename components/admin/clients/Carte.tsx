"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { aParis } from "@/lib/time";

/* Les pièces communes des cartes de la fiche client. */

/** Une carte ne montre jamais plus de cinq éléments (règle des listes). */
export const PAR_PAGE = 5;

export function Carte({
  titre,
  total,
  action,
  children,
}: {
  titre: string;
  /** Le nombre d'éléments, à côté du titre ; rien quand il n'y en a pas. */
  total?: number;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-baseline gap-2 font-display text-base font-bold text-navy">
          {titre}
          {!!total && (
            <span className="font-sans text-xs font-semibold tabular-nums text-ink-soft">
              {total}
            </span>
          )}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Lignes({ children }: { children: ReactNode }) {
  return <ul className="mt-2 divide-y divide-[rgba(0,35,75,0.07)]">{children}</ul>;
}

/** Une ligne qui mène à l'écran où l'élément se traite. */
export function Ligne({
  href,
  titre,
  detail,
  date,
  badge,
}: {
  href: string;
  titre: string;
  detail: string;
  /** Tuile de date, à gauche. */
  date?: string;
  badge?: { label: string; tone: BadgeTone };
}) {
  const jour = date ? aParis(date) : null;
  return (
    <li>
      <Link
        href={href}
        className="group flex min-h-14 items-center gap-3 py-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terra"
      >
        {jour && (
          <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-cream-deep leading-tight">
            <span className="font-display text-sm font-bold text-navy">{jour.getDate()}</span>
            <span className="text-xs text-ink-soft">
              {jour.toLocaleDateString("fr-FR", { month: "short" })}
            </span>
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span className="min-w-0">
            <span className="block text-[13px] font-semibold text-navy group-hover:text-terra-ink">
              {titre}
            </span>
            <span className="block text-xs text-ink-soft">{detail}</span>
          </span>
          {badge && <Badge tone={badge.tone} dot>{badge.label}</Badge>}
        </span>
        <ArrowRight
          className="h-3.5 w-3.5 shrink-0 text-ink-soft group-hover:text-navy"
          aria-hidden
        />
      </Link>
    </li>
  );
}

export function Vide({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-[13px] text-ink-mid">{children}</p>;
}

/** « 1 à 5 sur 7 » et ses deux flèches ; rien tant qu'une page suffit. */
export function Pages({
  page,
  total,
  nom,
  onPage,
}: {
  /** À partir de 1. */
  page: number;
  total: number;
  /** Ce qui est paginé, pour les lecteurs d'écran : « réservations ». */
  nom: string;
  onPage: (page: number) => void;
}) {
  if (total <= PAR_PAGE) return null;
  const debut = (page - 1) * PAR_PAGE + 1;
  return (
    <nav
      aria-label={`Pages : ${nom}`}
      className="mt-1 flex items-center justify-between border-t border-[rgba(0,35,75,0.07)] pt-3"
    >
      <span className="text-xs tabular-nums text-ink-soft" aria-live="polite">
        {debut} à {Math.min(total, page * PAR_PAGE)} sur {total}
      </span>
      <span className="flex gap-2">
        <button
          type="button"
          onClick={() => onPage(page - 1)}
          disabled={page <= 1}
          aria-label="Page précédente"
          className="btn btn-outline h-10 w-10 p-0 disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => onPage(page + 1)}
          disabled={page * PAR_PAGE >= total}
          aria-label="Page suivante"
          className="btn btn-outline h-10 w-10 p-0 disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" aria-hidden />
        </button>
      </span>
    </nav>
  );
}

/** Pagine une liste déjà chargée, cinq par cinq. */
export function usePages<T>(items: T[]) {
  const [demandee, setPage] = useState(1);
  // La liste a pu raccourcir après une relecture : jamais une page vide.
  const page = Math.min(demandee, Math.max(1, Math.ceil(items.length / PAR_PAGE)));
  return {
    visibles: items.slice((page - 1) * PAR_PAGE, page * PAR_PAGE),
    pages: { page, total: items.length, onPage: setPage },
  };
}

export function CarteEnAttente({ titre, lignes = 2 }: { titre: string; lignes?: number }) {
  return (
    <Carte titre={titre}>
      <SkeletonGroup label={`Chargement : ${titre}`} className="mt-3 space-y-2">
        {Array.from({ length: lignes }).map((_, i) => (
          <Skeleton key={i} className="h-12" />
        ))}
      </SkeletonGroup>
    </Carte>
  );
}
