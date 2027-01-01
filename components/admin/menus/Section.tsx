"use client";

import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import Link from "next/link";
import { AlertTriangle, Plus, RotateCw, UtensilsCrossed } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import { adminErrorMessage } from "@/lib/api/errors";

/**
 * L'enveloppe commune des trois onglets : chargement, panne, vide. Un écran
 * qui ne dit pas pourquoi il est vide envoie l'admin chercher la réponse
 * ailleurs.
 */
export function Section({
  query,
  empty,
  count,
  children,
}: {
  query: {
    isPending: boolean;
    isLoadingError: boolean;
    error: unknown;
    refetch: () => void;
  };
  empty: {
    Icon: typeof UtensilsCrossed;
    title: string;
    text: string;
    href: string;
    cta: string;
  };
  count: number;
  children: React.ReactNode;
}) {
  if (query.isLoadingError) {
    return (
      <section className="card p-6">
        <p className="flex items-start gap-2 text-sm text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {adminErrorMessage(query.error)}
        </p>
        <button
          onClick={() => query.refetch()}
          className="btn btn-outline btn-sm mt-4"
        >
          <RotateCw className="h-3 w-3" aria-hidden /> Réessayer
        </button>
      </section>
    );
  }

  if (query.isPending) {
    return (
      <SkeletonGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card h-64 p-4">
            <Skeleton className="h-full rounded-[10px]" />
          </div>
        ))}
      </SkeletonGroup>
    );
  }

  if (count === 0) {
    return (
      <section className="card">
        <EmptyState Icon={empty.Icon} title={empty.title} text={empty.text} />
        <div className="flex justify-center pb-10">
          <Link href={empty.href} className="btn btn-primary">
            <Plus className="h-4 w-4" aria-hidden /> {empty.cta}
          </Link>
        </div>
      </section>
    );
  }

  return <div className="space-y-5">{children}</div>;
}
