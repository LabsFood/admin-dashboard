"use client";

import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { adminErrorMessage } from "@/lib/api/errors";

/** Un tableau de la page URSSAF : en-têtes, et les états attente, échec, vide. */
export default function Tableau({
  colonnes,
  query,
  vide,
  children,
}: {
  colonnes: string[];
  query: { isPending: boolean; isLoadingError: boolean; error: unknown; refetch: () => void };
  vide: boolean;
  children: ReactNode;
}) {
  const plein = (contenu: ReactNode) => (
    <tr>
      <td colSpan={colonnes.length} className="py-10 text-center text-sm text-ink-mid">
        {contenu}
      </td>
    </tr>
  );
  return (
    <div className="card overflow-x-auto">
      <table className="table">
        <thead>
          <tr>
            {colonnes.map((c, i) => (
              <th key={i}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody aria-busy={query.isPending || undefined}>
          {query.isPending
            ? [0, 1, 2, 3, 4].map((i) => (
                <tr key={i} aria-hidden>
                  {colonnes.map((_, j) => (
                    <td key={j}>
                      <Skeleton className="h-4 w-full max-w-40" />
                    </td>
                  ))}
                </tr>
              ))
            : query.isLoadingError
              ? plein(
                  <>
                    <p>{adminErrorMessage(query.error)}</p>
                    <button
                      type="button"
                      onClick={() => query.refetch()}
                      className="btn btn-outline btn-sm mt-3"
                    >
                      Réessayer
                    </button>
                  </>,
                )
              : vide
                ? plein("Rien ici pour l'instant.")
                : children}
        </tbody>
      </table>
    </div>
  );
}

/** Deux lignes dans une cellule : l'essentiel, puis le détail en petit. */
export function Deux({
  haut,
  bas,
  basClass = "text-ink-soft",
}: {
  haut: ReactNode;
  bas?: ReactNode;
  basClass?: string;
}) {
  return (
    <>
      <div>{haut}</div>
      {bas ? <div className={`mt-0.5 text-xs ${basClass}`}>{bas}</div> : null}
    </>
  );
}
