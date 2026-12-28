"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { Pages } from "@/components/admin/clients/Carte";
import { DataTable } from "@/components/ui/DataTable";
import InfoPopover from "@/components/ui/InfoPopover";
import { Badge, type BadgeTone } from "@/components/uistacks/badge";
import { PAR_PAGE } from "@/lib/api/codes";
import { adminErrorMessage } from "@/lib/api/errors";
import type { Paginated } from "@/lib/api/types";
import { cn } from "@/lib/utils";

/* Les pièces communes des trois onglets et de leurs tiroirs. */

export function Bloc({
  titre,
  aide,
  action,
  children,
}: {
  titre: string;
  aide?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <h2 className="flex items-center gap-1.5 font-display text-base font-bold text-navy">
          {titre}
          {aide && <InfoPopover label={`À propos : ${titre}`}>{aide}</InfoPopover>}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Une valeur, et sa précision en dessous. */
export function Deux({ haut, bas }: { haut: ReactNode; bas?: ReactNode }) {
  return (
    <span className="whitespace-nowrap tabular-nums">
      <span className="block font-semibold text-navy">{haut}</span>
      {bas && <span className="block text-xs text-ink-soft">{bas}</span>}
    </span>
  );
}

export const Code = ({ children }: { children: ReactNode }) => (
  <span className="whitespace-nowrap font-mono text-[13px] text-navy">{children}</span>
);

export const Statut = ({ label, tone }: { label: string; tone: BadgeTone }) => (
  <Badge variant="status" dot tone={tone} className="whitespace-nowrap">
    {label}
  </Badge>
);

/** Une liste de l'API, cinq lignes par page. */
export function Liste<T extends { id: string }>({
  requete,
  colonnes,
  page,
  onPage,
  vide,
  nom,
}: {
  requete: {
    data?: Paginated<T>;
    isPending: boolean;
    isError: boolean;
    error: unknown;
    refetch: () => unknown;
  };
  colonnes: ColumnDef<T>[];
  page: number;
  onPage: (page: number) => void;
  vide: string;
  /** Ce qui est paginé, pour les lecteurs d'écran. */
  nom: string;
}) {
  const table = useReactTable({
    data: requete.data?.data ?? AUCUNE,
    columns: colonnes,
    getRowId: (r) => r.id,
    getCoreRowModel: getCoreRowModel(),
    enableSorting: false,
    manualPagination: true,
  });
  const total = requete.data?.meta.total ?? 0;
  return (
    <>
      <DataTable
        table={table}
        emptyLabel={vide}
        loading={requete.isPending}
        rowCount={PAR_PAGE}
        error={
          requete.isError && !requete.data
            ? { message: adminErrorMessage(requete.error), onRetry: () => requete.refetch() }
            : undefined
        }
      />
      {total > PAR_PAGE && (
        <div className="px-5 pb-4">
          <Pages page={page} total={total} nom={nom} onPage={onPage} />
        </div>
      )}
    </>
  );
}
const AUCUNE: never[] = [];

/* ── Formulaires ───────────────────────────────────────────────────────────── */

const Etoile = () => (
  <span className="text-danger" aria-hidden>
    {" "}
    *
  </span>
);

export const Obligatoire = () => (
  <p className="text-xs text-ink-mid">
    <span className="font-semibold text-danger">*</span> Champ obligatoire
  </p>
);

export function Etiquette({
  htmlFor,
  requis,
  children,
}: {
  htmlFor?: string;
  requis?: boolean;
  children: ReactNode;
}) {
  const Balise = htmlFor ? "label" : "p";
  return (
    <Balise htmlFor={htmlFor} className="mb-1.5 block text-xs font-semibold text-navy">
      {children}
      {requis && <Etoile />}
    </Balise>
  );
}

export function Champ({
  label,
  value,
  onChange,
  aide,
  erreur,
  unite,
  className,
  ...input
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  aide?: string;
  /** Remplace l'aide, en rouge. */
  erreur?: string | false | null;
  unite?: ReactNode;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const id = useId();
  const sous = erreur || aide;
  return (
    <div>
      <Etiquette htmlFor={id} requis={input.required}>
        {label}
      </Etiquette>
      <span className="relative block">
        <input
          {...input}
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={sous ? `${id}-aide` : undefined}
          className={cn("input-base", !!unite && "pr-11", className)}
        />
        {unite && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-soft">
            {unite}
          </span>
        )}
      </span>
      {sous && (
        <span
          id={`${id}-aide`}
          className={cn("mt-1 block text-xs", erreur ? "text-danger" : "text-ink-soft")}
        >
          {sous}
        </span>
      )}
    </div>
  );
}

export function Selection<T extends string>({
  label,
  value,
  onChange,
  options,
  requis,
  disabled,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { id: T; label: string }[];
  requis?: boolean;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <Etiquette htmlFor={id} requis={requis}>
        {label}
      </Etiquette>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as T)}
        className="input-base"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
