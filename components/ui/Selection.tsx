"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";

/* ─────────────────────────────────────────────────────────────────────────────
   Choisir plusieurs lignes et agir dessus en une fois.

   Une seule règle : on n'agit jamais sur une ligne qu'on ne voit pas. Le choix
   se lit donc toujours à travers les lignes affichées (`choisis`), et les
   écrans le vident quand un filtre, une recherche ou une page change.
   ───────────────────────────────────────────────────────────────────────────── */

export function useSelection<T extends { id: string }>(visibles: readonly T[], bloque = false) {
  const [choix, setChoix] = useState<ReadonlySet<string>>(new Set());
  const choisis = visibles.filter((v) => choix.has(v.id));
  const n = choisis.length;

  // Échap vide la sélection, sauf quand une fenêtre est ouverte (elle se ferme d'abord).
  useEffect(() => {
    if (n === 0 || bloque) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setChoix(new Set());
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [n, bloque]);

  return {
    choisis,
    a: (id: string) => choix.has(id),
    basculer: (id: string) =>
      setChoix((avant) => {
        const apres = new Set(avant);
        if (!apres.delete(id)) apres.add(id);
        return apres;
      }),
    tout: () => setChoix(new Set(visibles.map((v) => v.id))),
    vider: () => setChoix(new Set()),
  };
}

/** Une case à cocher, avec une zone cliquable de 40 px. */
export function Case({
  checked,
  partielle = false,
  onChange,
  label,
  className,
}: {
  checked: boolean;
  /** Une partie des lignes seulement est cochée. */
  partielle?: boolean;
  onChange: (oui: boolean) => void;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = partielle && !checked;
  }, [partielle, checked]);
  return (
    <label
      className={cn(
        "-m-2.5 inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center",
        className,
      )}
    >
      <input
        ref={ref}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-label={label}
        className="h-[18px] w-[18px] cursor-pointer accent-navy"
      />
    </label>
  );
}

/** « Tout sélectionner » : les lignes affichées, et elles seules. */
export function ToutChoisir({
  n,
  choisis,
  nom,
  onTout,
  onVider,
  className,
}: {
  n: number;
  choisis: number;
  /** « le plat affiché » et « plats affichés ». */
  nom: { un: string; plusieurs: string };
  onTout: () => void;
  onVider: () => void;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3 text-[13px] text-ink-mid", className)}>
      <Case
        checked={n > 0 && choisis === n}
        partielle={choisis > 0}
        onChange={(oui) => (oui ? onTout() : onVider())}
        label="Tout sélectionner"
      />
      <span>
        <span className="font-semibold">Tout sélectionner</span>
        <span className="text-ink-soft">
          {" · "}
          {n > 1 ? `les ${n} ${nom.plusieurs}` : nom.un}
        </span>
      </span>
    </div>
  );
}

/** La barre des actions groupées, collée en bas de l'écran tant qu'une ligne est cochée. */
export function BarreSelection({
  texte,
  onVider,
  children,
}: {
  texte: string;
  onVider: () => void;
  children: ReactNode;
}) {
  return (
    <div
      role="region"
      aria-label="Actions sur la sélection"
      // Au-dessus de la barre de navigation du téléphone.
      className="sticky bottom-24 z-30 lg:bottom-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-navy px-4 py-2.5 text-sm text-white"
    >
      <span role="status" className="font-bold tabular-nums">
        {texte}
      </span>
      <button
        type="button"
        onClick={onVider}
        className="min-h-10 font-semibold underline underline-offset-4 opacity-90 hover:opacity-100"
      >
        Tout désélectionner
      </button>
      <div className="flex flex-wrap gap-2 sm:ml-auto">{children}</div>
    </div>
  );
}

/** Un bouton de la barre : blanc sur marine, rouge quand le geste retire quelque chose. */
export function ActionGroupee({
  danger = false,
  className,
  ...props
}: React.ComponentProps<"button"> & { danger?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "btn btn-sm bg-white",
        danger ? "text-danger hover:bg-danger-soft" : "text-navy hover:bg-cream-soft",
        className,
      )}
      {...props}
    />
  );
}

/** Ce qu'une action groupée n'a pas pu faire : reste affiché jusqu'à ce qu'on le ferme. */
export function BilanRefus({
  titre,
  refus,
  onFermer,
  children,
}: {
  titre: string;
  refus: readonly { id: string; nom: string; raison: string }[];
  onFermer: () => void;
  /** Une issue à proposer, par exemple « Archiver ». */
  children?: ReactNode;
}) {
  return (
    <section role="alert" className="card p-4">
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden />
        <p className="flex-1 text-sm font-semibold text-navy">{titre}</p>
        <button
          type="button"
          onClick={onFermer}
          aria-label="Fermer"
          className="hit -m-1 flex h-7 w-7 items-center justify-center rounded-md text-ink-soft hover:text-navy"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <ul className="mt-2 max-h-56 space-y-1 overflow-y-auto pl-6 text-[13px] text-ink-mid">
        {refus.map((r) => (
          <li key={r.id}>
            <span className="font-semibold text-navy">{r.nom}</span> : {r.raison}
          </li>
        ))}
      </ul>
      {children && <div className="mt-3 pl-6">{children}</div>}
    </section>
  );
}
