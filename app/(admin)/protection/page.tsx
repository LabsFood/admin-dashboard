"use client";

import { RotateCw } from "lucide-react";
import DerniereHeure from "@/components/admin/protection/DerniereHeure";
import {
  CandidaturesEnAttente,
  ComptesBloques,
} from "@/components/admin/protection/ListesProtection";
import ModeAttaque from "@/components/admin/protection/ModeAttaque";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { adminErrorMessage } from "@/lib/api/errors";
import { useProtection } from "@/lib/api/protection";

export default function ProtectionPage() {
  const { data, isPending, error, refetch } = useProtection();

  if (isPending) {
    return (
      <SkeletonGroup label="Chargement de la protection" className="space-y-6">
        <Skeleton className="h-52 rounded-2xl" />
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-32 rounded-2xl" />
      </SkeletonGroup>
    );
  }

  if (!data) {
    return (
      <section className="card mx-auto max-w-lg p-6 text-center">
        <p className="font-display text-lg font-bold text-navy">Chargement impossible</p>
        <p className="mt-2 text-sm text-ink-mid">{adminErrorMessage(error)}</p>
        <button onClick={() => refetch()} className="btn btn-outline mt-5">
          <RotateCw className="h-4 w-4" aria-hidden /> Réessayer
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <ModeAttaque mode={data.attackMode} />
      <DerniereHeure lastHour={data.lastHour} />
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
        <CandidaturesEnAttente />
        <ComptesBloques />
      </div>
    </div>
  );
}
