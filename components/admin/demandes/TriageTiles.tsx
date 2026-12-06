"use client";

import { cn } from "@/lib/utils";
import { TRIAGES, type Triage } from "./triage";

/**
 * Les quatre étapes de la file, qui servent aussi de filtre : un clic montre
 * les demandes de cette étape, un second clic les montre toutes. Le nombre
 * « à attribuer » passe en rouge dès qu'il y en a une : c'est la seule file où
 * un client attend sans que personne ne puisse lui répondre.
 */
export default function TriageTiles({
  comptes,
  actif,
  onChange,
  chargement,
}: {
  comptes: Record<Triage, number>;
  actif: Triage | null;
  onChange: (t: Triage | null) => void;
  chargement: boolean;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {TRIAGES.map((t) => {
        const n = comptes[t.id];
        const choisi = actif === t.id;
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={choisi}
            onClick={() => onChange(choisi ? null : t.id)}
            className={cn(
              // Un anneau plutôt qu'une bordure : il ne prend pas de place (choisir ne
              // fait pas bouger la grille) et la règle `* { border-color }` du thème
              // ne l'écrase pas.
              "rounded-[10px] bg-paper px-4 py-3.5 text-left transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy",
              choisi ? "ring-2 ring-navy" : "hover:ring-1 hover:ring-[rgba(0,35,75,0.18)]",
            )}
          >
            <span className="flex items-baseline gap-2">
              <span
                className={cn(
                  "font-display text-[28px] font-bold leading-none tabular-nums",
                  t.urgent && n > 0 ? "text-danger" : "text-navy",
                )}
              >
                {chargement ? "…" : n}
              </span>
              <span className="text-sm font-semibold leading-tight text-ink">{t.label}</span>
            </span>
            <span className="mt-1.5 block text-xs leading-snug text-ink-soft">{t.detail}</span>
          </button>
        );
      })}
    </div>
  );
}
