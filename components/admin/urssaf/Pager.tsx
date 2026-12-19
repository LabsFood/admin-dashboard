"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

/** Pagination côté serveur : la page et le total viennent de l'API. */
export default function Pager({
  page,
  pageSize,
  total,
  onPage,
  note,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPage: (p: number) => void;
  note?: string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div className="flex items-center justify-between px-1 pt-3 text-xs text-ink-soft">
      <span className="tabular-nums">
        {from}–{to} sur {total}
        {note ? ` · ${note}` : ""}
      </span>
      {pages > 1 && (
        <span className="flex gap-2">
          <button
            type="button"
            className="btn btn-sm btn-outline"
            disabled={page <= 1}
            onClick={() => onPage(page - 1)}
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Précédent
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            disabled={page >= pages}
            onClick={() => onPage(page + 1)}
          >
            Suivant <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </span>
      )}
    </div>
  );
}
