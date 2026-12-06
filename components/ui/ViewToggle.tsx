"use client";

import { useSyncExternalStore } from "react";
import { LayoutGrid, List } from "lucide-react";
import { cn } from "@/lib/utils";

export type Vue = "cartes" | "liste";

/* Le choix est retenu par écran, dans ce navigateur. Stockage bloqué (navigation
   privée) : il vaut pour la page ouverte, rien de plus. */
const abonnes = new Set<() => void>();
const memoire = new Map<string, Vue>();

function lire(cle: string): Vue {
  const enMemoire = memoire.get(cle);
  if (enMemoire) return enMemoire;
  try {
    return localStorage.getItem(cle) === "liste" ? "liste" : "cartes";
  } catch {
    return "cartes";
  }
}

function sAbonner(prevenir: () => void) {
  abonnes.add(prevenir);
  return () => {
    abonnes.delete(prevenir);
  };
}

export function useVue(ecran: string) {
  const cle = `labsfood.console.vue.${ecran}`;
  const vue = useSyncExternalStore(
    sAbonner,
    () => lire(cle),
    (): Vue => "cartes",
  );
  const choisir = (v: Vue) => {
    memoire.set(cle, v);
    try {
      localStorage.setItem(cle, v);
    } catch {
      /* le choix reste en mémoire */
    }
    abonnes.forEach((prevenir) => prevenir());
  };
  return [vue, choisir] as const;
}

export default function ViewToggle({
  value,
  onChange,
}: {
  value: Vue;
  onChange: (v: Vue) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Affichage"
      className="hairline inline-flex shrink-0 gap-1 rounded-lg border bg-paper p-1"
    >
      {(
        [
          { id: "cartes", label: "Cartes", Icon: LayoutGrid },
          { id: "liste", label: "Liste", Icon: List },
        ] as const
      ).map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={cn(
            "inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors",
            value === id ? "bg-navy text-white" : "text-ink-mid hover:text-navy",
          )}
        >
          <Icon className="h-4 w-4" aria-hidden />
          {label}
        </button>
      ))}
    </div>
  );
}
