"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";
import InfoPopover from "@/components/ui/InfoPopover";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { adminErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { dansBornes, ecrireNombre, lireNombre, type Borne } from "./regles";
import type { Lecture } from "./useReglages";

/* Les pièces de la page « Réglages du site ». */

export function Carte({
  titre,
  Icon,
  aide,
  children,
}: {
  titre: string;
  Icon: LucideIcon;
  aide?: string;
  children: ReactNode;
}) {
  return (
    <section className="card overflow-hidden">
      <h2 className="flex items-center gap-2 px-5 py-4 font-display text-base font-bold text-navy">
        <Icon className="h-[18px] w-[18px] shrink-0 text-terra-deep" aria-hidden />
        {titre}
        {aide && <InfoPopover label={`À propos : ${titre}`}>{aide}</InfoPopover>}
      </h2>
      {children}
    </section>
  );
}

/** Le contenu d'une carte une fois lu ; avant, un squelette, ou l'erreur et « Réessayer ». */
export function Lu<T>({
  lecture,
  valeur,
  lignes,
  children,
}: {
  lecture: Lecture;
  valeur: T | undefined;
  lignes: number;
  children: (valeur: T) => ReactNode;
}) {
  if (valeur !== undefined) return children(valeur);
  if (lecture.isLoadingError) {
    return (
      <div role="alert" className="hairline space-y-3 border-t px-5 py-4">
        <p className="text-[13px] text-danger">{adminErrorMessage(lecture.error)}</p>
        <button type="button" onClick={() => lecture.refetch()} className="btn btn-sm btn-outline">
          Réessayer
        </button>
      </div>
    );
  }
  return (
    <SkeletonGroup className="hairline space-y-5 border-t px-5 py-5">
      {Array.from({ length: lignes }, (_, i) => (
        <Skeleton key={i} className="h-11" />
      ))}
    </SkeletonGroup>
  );
}

/** Une ligne de réglage : le nom et ce qu'il fait à gauche, la commande à droite. */
export function Ligne({
  nom,
  detail,
  aide,
  modifie,
  children,
}: {
  nom: string;
  detail: string;
  aide?: string;
  modifie?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="hairline grid gap-x-8 gap-y-3 border-t px-5 py-4 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] md:items-center">
      <div>
        <p className="flex items-center gap-1.5 text-sm font-semibold text-navy">
          {nom}
          {aide && <InfoPopover label={`À propos : ${nom}`}>{aide}</InfoPopover>}
          {modifie && (
            <span
              role="img"
              aria-label="Modifié, pas encore enregistré"
              className="h-1.5 w-1.5 rounded-full bg-terra"
            />
          )}
        </p>
        <p className="text-xs text-ink-mid">{detail}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function Interrupteur({
  on,
  onChange,
  label,
  disabled,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className="flex h-10 shrink-0 items-center gap-2 rounded-md text-xs font-semibold text-navy focus-visible:outline-2 focus-visible:outline-terra disabled:opacity-60"
    >
      {on ? "Allumé" : "Éteint"}
      <span
        aria-hidden
        className={cn(
          "flex h-6 w-11 items-center rounded-full p-0.5",
          on ? "justify-end bg-navy" : "justify-start bg-[rgba(0,35,75,0.45)]",
        )}
      >
        <span className="h-5 w-5 rounded-full bg-white shadow-sm" />
      </span>
    </button>
  );
}

/** La case chiffrée : on y tape librement, la valeur reste dans l'unité de l'API. */
export function Nombre({
  label,
  value,
  onChange,
  borne,
  unite,
  echelle = 1,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  borne: Borne;
  unite: string;
  echelle?: number;
}) {
  const [texte, setTexte] = useState<string | null>(null);
  // Le texte tapé, tant qu'il dit la même valeur : la jauge ou « Annuler » reprennent la main.
  const tape = texte !== null && Object.is(lireNombre(texte, echelle), value) ? texte : null;
  return (
    <span className="relative block w-28 shrink-0">
      <input
        aria-label={label}
        value={tape ?? ecrireNombre(value, echelle)}
        inputMode="decimal"
        aria-invalid={!dansBornes(value, borne)}
        onChange={(e) => {
          setTexte(e.target.value);
          onChange(lireNombre(e.target.value, echelle));
        }}
        // Une saisie illisible reste visible : la barre du bas dit pourquoi rien ne part.
        onBlur={() => Number.isFinite(value) && setTexte(null)}
        className="input-base pr-12 text-right font-semibold tabular-nums"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-soft"
      >
        {unite}
      </span>
    </span>
  );
}

/**
 * Une jauge et sa case chiffrée, toujours d'accord. `maxJauge` borne la jauge aux valeurs
 * courantes ; au-delà, la case. `rappel` propose de revenir à la valeur par défaut.
 */
export function Jauge({
  label,
  value,
  onChange,
  borne,
  unite,
  echelle = 1,
  pas = 1,
  maxJauge,
  rappel = true,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  borne: Borne;
  unite: string;
  echelle?: number;
  /** Dans l'unité de l'API. */
  pas?: number;
  maxJauge?: number;
  rappel?: boolean;
}) {
  const { min, max, defaut } = borne;
  const haut = maxJauge ?? max;
  const place = Number.isFinite(value) ? Math.min(haut, Math.max(min, value)) : min;
  const part = (place - min) / (haut - min);
  // Le curseur fait 20 px : son centre va de 10 px à la largeur moins 10 px, comme le natif.
  const centre = `calc(10px + (100% - 20px) * ${part})`;
  return (
    <div className="flex items-start gap-4">
      <div className="min-w-0 flex-1">
        <div className="relative h-10 rounded-md has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-terra">
          <span
            aria-hidden
            className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 overflow-hidden rounded-full bg-cream-deep"
          >
            <span className="block h-full bg-navy" style={{ width: centre }} />
          </span>
          <span
            aria-hidden
            className="pointer-events-none absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[inset_0_0_0_4px_var(--color-navy)]"
            style={{ left: centre }}
          />
          <input
            type="range"
            aria-label={label}
            aria-valuetext={`${ecrireNombre(value, echelle)} ${unite}`}
            min={min}
            max={haut}
            step={pas}
            value={place}
            onChange={(e) => onChange(Number(e.target.value))}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>
        <div className="flex justify-between gap-2 text-xs tabular-nums text-ink-soft">
          <span>
            {ecrireNombre(min, echelle)} {unite}
          </span>
          {rappel && value !== defaut && (
            <button
              type="button"
              onClick={() => onChange(defaut)}
              className="hit whitespace-nowrap font-semibold text-terra-ink underline underline-offset-2"
            >
              Remettre {ecrireNombre(defaut, echelle)} {unite}
            </button>
          )}
          <span>
            {ecrireNombre(haut, echelle)}
            {haut < max && "+"} {unite}
          </span>
        </div>
      </div>
      <Nombre
        label={`${label}, valeur exacte`}
        value={value}
        onChange={onChange}
        borne={borne}
        unite={unite}
        echelle={echelle}
      />
    </div>
  );
}

/** Un choix unique en pilules : de vrais boutons radio, donc les flèches du clavier. */
export function Pilules<T extends string | number>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { valeur: T; nom: string }[];
}) {
  const nom = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex w-fit max-w-full flex-wrap gap-0.5 rounded-[24px] bg-[rgba(0,35,75,0.06)] p-1"
    >
      {options.map((o) => (
        <label
          key={o.valeur}
          className={cn(
            "flex h-10 min-w-10 cursor-pointer items-center justify-center rounded-full px-3 text-[13px] font-semibold tabular-nums has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-terra md:h-8 md:min-w-9",
            o.valeur === value ? "bg-navy text-white" : "text-ink-mid hover:text-navy",
          )}
        >
          <input
            type="radio"
            name={nom}
            checked={o.valeur === value}
            onChange={() => onChange(o.valeur)}
            className="sr-only"
          />
          {o.nom}
        </label>
      ))}
    </div>
  );
}

export function Accordeon({
  titre,
  resume,
  Icon,
  modifie,
  children,
}: {
  titre: string;
  resume: string;
  Icon: LucideIcon;
  modifie?: boolean;
  children: ReactNode;
}) {
  const [ouvert, setOuvert] = useState(false);
  const id = useId();
  return (
    <section className="card overflow-hidden">
      <h2>
        <button
          type="button"
          aria-expanded={ouvert}
          aria-controls={id}
          onClick={() => setOuvert(!ouvert)}
          className="flex w-full items-center gap-3 px-5 py-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-navy"
        >
          <Icon className="h-[18px] w-[18px] shrink-0 text-terra-deep" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 font-display text-base font-bold text-navy">
              {titre}
              {modifie && (
                <span
                  role="img"
                  aria-label="Modifié, pas encore enregistré"
                  className="h-1.5 w-1.5 rounded-full bg-terra"
                />
              )}
            </span>
            <span className="block text-xs text-ink-mid">{resume}</span>
          </span>
          <ChevronDown
            className={cn("h-5 w-5 shrink-0 text-ink-soft", ouvert && "rotate-180")}
            aria-hidden
          />
        </button>
      </h2>
      <div id={id} hidden={!ouvert}>
        {ouvert && children}
      </div>
    </section>
  );
}
