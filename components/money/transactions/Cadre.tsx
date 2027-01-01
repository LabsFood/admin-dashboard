"use client";

import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { Receipt, RotateCw } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import { adminErrorMessage } from "@/lib/api/errors";

/* ── Pièces communes ───────────────────────────────────────────────────────── */

export function Entete({
  Icon,
  titre,
  texte,
}: {
  Icon: typeof Receipt;
  titre: string;
  texte: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream-deep text-navy">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <h2 className="font-display text-lg font-bold text-navy">{titre}</h2>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-ink-mid">{texte}</p>
      </div>
    </div>
  );
}

/** Attente, échec, vide : les trois états qu'une liste doit savoir dire. */
export function Corps({
  query,
  vide,
  children,
}: {
  query: {
    isPending: boolean;
    isLoadingError: boolean;
    error: unknown;
    refetch: () => void;
    data?: unknown[];
  };
  vide: { Icon: typeof Receipt; title: string; text: string };
  children: React.ReactNode;
}) {
  if (query.isPending) {
    return (
      <SkeletonGroup className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="card h-24 p-4">
            <Skeleton className="h-full rounded-[10px]" />
          </div>
        ))}
      </SkeletonGroup>
    );
  }

  if (query.isLoadingError) {
    return (
      <div className="card p-8 text-center">
        <p className="font-display text-base font-bold text-navy">
          Chargement impossible
        </p>
        <p className="mt-1 text-sm text-ink-mid">
          {adminErrorMessage(query.error)}
        </p>
        <button onClick={() => query.refetch()} className="btn btn-navy mt-4">
          <RotateCw className="h-4 w-4" /> Réessayer
        </button>
      </div>
    );
  }

  if ((query.data ?? []).length === 0) {
    return (
      <div className="card">
        <EmptyState Icon={vide.Icon} title={vide.title} text={vide.text} />
      </div>
    );
  }

  return <>{children}</>;
}
