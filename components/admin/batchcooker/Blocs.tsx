"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Compteur({ label, valeur }: { label: string; valeur: number }) {
  return (
    <div className="rounded-lg bg-cream-soft px-3 py-2.5">
      <dd className="font-display text-xl font-bold text-navy">{valeur}</dd>
      <dt className="text-xs text-ink-soft">{label}</dt>
    </div>
  );
}

export function Bloc({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <section className="card p-5">
      <h3 className="font-display text-base font-bold text-navy">{titre}</h3>
      <dl className="hairline mt-3 space-y-2 border-t pt-3">{children}</dl>
    </section>
  );
}

export function Ligne({
  label,
  valeur,
  mono,
}: {
  label: ReactNode;
  valeur?: string | null;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 text-sm">
      <dt className="text-ink-soft">{label}</dt>
      <dd className={cn("text-right text-navy", mono && "font-mono text-[13px]")}>
        {valeur || <span className="text-ink-soft">Non renseigné</span>}
      </dd>
    </div>
  );
}
