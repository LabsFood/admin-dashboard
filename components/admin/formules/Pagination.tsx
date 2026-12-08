"use client";

import { compte } from "@/lib/lot";

/** « 1 à 5 sur 8 », Précédent, Suivant : cinq éléments par page (MajorD, 08/12). */
export default function Pagination({
  vue,
  total,
  nom,
  onPage,
}: {
  vue: { page: number; pages: number; debut: number; fin: number };
  total: number;
  /** Au singulier : « batch cooker », « formule ». */
  nom: string;
  onPage: (page: number) => void;
}) {
  return (
    <nav
      aria-label="Pages"
      className="flex flex-wrap items-center justify-between gap-2"
    >
      <span className="text-[13px] tabular-nums text-ink-soft">
        {vue.debut} à {vue.fin} sur {compte(total, nom)}
      </span>
      <span className="flex gap-2">
        <button
          type="button"
          onClick={() => onPage(vue.page - 1)}
          disabled={vue.page === 0}
          className="btn btn-sm btn-outline"
        >
          Précédent
        </button>
        <button
          type="button"
          onClick={() => onPage(vue.page + 1)}
          disabled={vue.page >= vue.pages - 1}
          className="btn btn-sm btn-outline"
        >
          Suivant
        </button>
      </span>
    </nav>
  );
}
