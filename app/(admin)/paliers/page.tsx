"use client";

import { RotateCw } from "lucide-react";
import GrillePaliers from "@/components/admin/paliers/GrillePaliers";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { useChefTierGrid } from "@/lib/api/admin";
import { adminErrorMessage } from "@/lib/api/errors";

export default function PaliersPage() {
  const grille = useChefTierGrid();

  if (grille.isPending) {
    return (
      <SkeletonGroup className="space-y-5">
        <Skeleton className="h-24 w-full rounded-[10px]" />
        <Skeleton className="h-96 w-full rounded-[10px]" />
      </SkeletonGroup>
    );
  }
  // Une relecture ratée garde la grille déjà lue, et la saisie en cours.
  if (!grille.data) {
    return (
      <section role="alert" className="card mx-auto max-w-lg p-6 text-center">
        <p className="text-sm text-ink-mid">{adminErrorMessage(grille.error)}</p>
        <button onClick={() => grille.refetch()} className="btn btn-outline btn-sm mt-4">
          <RotateCw className="h-3 w-3" aria-hidden /> Réessayer
        </button>
      </section>
    );
  }
  return <GrillePaliers grille={grille.data} />;
}
