import type { CesuFeeSetting } from "@/lib/api/admin";
import type { GroceriesSetting } from "@/lib/api/bookings";
import { CHEF_TIERS, type ChefTier } from "@/lib/api/chefs";
import type { SeriesSetting } from "@/lib/api/series";

/* Les réglages du site, sans écran : bornes, contrôles et listes. L'API revérifie tout.
   Les valeurs restent dans l'unité de l'API (centimes, points de base). */

export interface Element {
  code: string;
  label: string;
}

/** L'interrupteur des sessions régulières est à part : il s'applique tout de suite. */
export type Calendrier = Omit<SeriesSetting, "enabled">;
export type Courses = Omit<GroceriesSetting, "updatedAt">;
export type Cesu = Pick<CesuFeeSetting, "defaultBps" | "byTier">;

export interface Reglages {
  calendrier: Calendrier;
  courses: Courses;
  cesu: Cesu;
  frais: number;
  modes: Element[];
  rayons: Element[];
  profils: Element[];
}
export type Cle = keyof Reglages;
export type Brouillon = Partial<Reglages>;

/** Bornes et valeur par défaut de l'API. */
export const BORNES = {
  horizonWeeks: { min: 1, max: 12, defaut: 4 },
  confirmDays: { min: 5, max: 28, defaut: 10 },
  remindDays: { min: 4, max: 27, defaut: 7 },
  releaseDays: { min: 3, max: 21, defaut: 5 },
  budgetMaxCents: { min: 1_000, max: 100_000, defaut: 10_000 },
  recommendedShoppingFeeMinCents: { min: 0, max: 20_000, defaut: 1_500 },
  minCancelNoticeMinutes: { min: 30, max: 1_440, defaut: 120 },
  instantPayoutFeeBps: { min: 0, max: 1_000, defaut: 150 },
  instantPayoutFeeMinCents: { min: 0, max: 1_000, defaut: 50 },
  cesuBps: { min: 0, max: 3_000, defaut: 1_000 },
  frais: { min: 1, max: 14, defaut: 4 },
} as const;
export type Borne = { min: number; max: number; defaut: number };

export const MAX_ELEMENTS = 30;
export const PAR_PAGE = 5;

export const dansBornes = (v: number, { min, max }: Borne) => Number.isInteger(v) && v >= min && v <= max;

/** « 1 200,50 » → `120050` avec une échelle de 100 ; `NaN` si ce n'est pas un nombre. */
export function lireNombre(texte: string, echelle = 1): number {
  const propre = texte.replace(/\s/g, "").replace(",", ".");
  return propre === "" ? NaN : Math.round(Number(propre) * echelle);
}

export const ecrireNombre = (valeur: number, echelle = 1) =>
  Number.isFinite(valeur) ? (valeur / echelle).toLocaleString("fr-FR", { maximumFractionDigits: 2 }) : "";

export const memeValeur = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  const cles = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...cles].every((c) =>
    memeValeur((a as Record<string, unknown>)[c], (b as Record<string, unknown>)[c]),
  );
};

/** Combien de réglages changent entre ce que l'API a donné et la saisie. Une liste compte pour un. */
export function compterChangements(lu: unknown, saisi: unknown): number {
  if (memeValeur(lu, saisi)) return 0;
  const objet = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
  if (!objet(lu) || !objet(saisi)) return 1;
  const cles = new Set([...Object.keys(lu), ...Object.keys(saisi)]);
  return [...cles].reduce((n, c) => n + compterChangements(lu[c], saisi[c]), 0);
}

function refusCalendrier(c: Calendrier): string | null {
  const ok = (["horizonWeeks", "confirmDays", "remindDays", "releaseDays"] as const).every((k) =>
    dansBornes(c[k], BORNES[k]),
  );
  if (!ok) return "Sessions régulières : un délai sort de ses limites.";
  if (!(c.confirmDays > c.remindDays && c.remindDays > c.releaseDays))
    return "Sessions régulières : la demande vient d’abord, puis le rappel, puis la libération du créneau.";
  if (c.horizonWeeks * 7 < c.confirmDays)
    return "Sessions régulières : gardez les créneaux au moins jusqu’à la demande de confirmation.";
  return null;
}

const refusListe = (nom: string, liste: Element[]) =>
  liste.length === 0 || liste.length > MAX_ELEMENTS || liste.some((e) => !e.label.trim())
    ? `${nom} : un nom est vide.`
    : null;

const CONTROLES: { [K in Cle]: (v: Reglages[K]) => string | null } = {
  calendrier: refusCalendrier,
  courses: (c) =>
    (
      [
        "budgetMaxCents",
        "recommendedShoppingFeeMinCents",
        "minCancelNoticeMinutes",
        "instantPayoutFeeBps",
        "instantPayoutFeeMinCents",
      ] as const
    ).every((k) => dansBornes(c[k], BORNES[k]))
      ? null
      : "Courses : une valeur sort de ses limites.",
  cesu: (c) =>
    [c.defaultBps, ...Object.values(c.byTier)].every((t) => dansBornes(t, BORNES.cesuBps))
      ? null
      : "Frais CESU : un taux va de 0 à 30 %.",
  frais: (j) => (dansBornes(j, BORNES.frais) ? null : "Conservation : de 1 à 14 jours."),
  modes: (l) => refusListe("Modes de réchauffage", l),
  rayons: (l) => refusListe("Rayons des courses", l),
  profils: (l) => refusListe("Profils de recette", l),
};

/** La première raison de ne pas enregistrer, ou `null`. */
export function refus(brouillon: Brouillon): string | null {
  for (const cle of Object.keys(brouillon) as Cle[]) {
    const controle = CONTROLES[cle] as (v: unknown) => string | null;
    const raison = controle(brouillon[cle]);
    if (raison) return raison;
  }
  return null;
}

/* ── Listes ────────────────────────────────────────────────────────────────── */

/** « Micro-ondes » → `micro-ondes` : le code que l'API accepte, tiré du nom. */
const codeDe = (label: string) =>
  label
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

/** La liste avec ce nom en plus ; la même liste si le nom ne donne aucun code ou si elle est pleine. */
export function ajouter(liste: Element[], nom: string): Element[] {
  const label = nom.trim();
  const base = codeDe(label);
  if (!base || liste.length >= MAX_ELEMENTS) return liste;
  let code = base;
  // L'API borne le code à 40 caractères : le suffixe se compte dedans.
  for (let n = 2; liste.some((e) => e.code === code); n++) {
    const suffixe = `-${n}`;
    code = `${base.slice(0, 40 - suffixe.length).replace(/-$/, "")}${suffixe}`;
  }
  return [...liste, { code, label }];
}

export function deplacer(liste: Element[], i: number, pas: -1 | 1): Element[] {
  if (!liste[i] || !liste[i + pas]) return liste;
  const suite = [...liste];
  [suite[i], suite[i + pas]] = [suite[i + pas], suite[i]];
  return suite;
}

/* ── Frais CESU ────────────────────────────────────────────────────────────── */

/** Le même palier sans taux propre (`null`) ou avec. */
export function tauxDuPalier(cesu: Cesu, palier: ChefTier, bps: number | null): Cesu {
  const byTier = Object.fromEntries(
    CHEF_TIERS.filter((t) => t !== palier && cesu.byTier[t] !== undefined).map((t) => [t, cesu.byTier[t]]),
  ) as Cesu["byTier"];
  return { ...cesu, byTier: bps === null ? byTier : { ...byTier, [palier]: bps } };
}

/**
 * Ce que touche le batch cooker sur un paiement en CESU, comme `netPrice` dans l'API :
 * la TVA sort du TTC, la commission se prend sur le HT, les frais sur ce qui reste.
 */
export function reverseCesu(ttcCents: number, tvaBps: number, commissionBps: number, fraisBps: number) {
  const ht = Math.round((ttcCents * 10_000) / (10_000 + tvaBps));
  const commission = Math.round((ht * commissionBps) / 10_000);
  const frais = Math.round(((ht - commission) * fraisBps) / 10_000);
  return { ht, tva: ttcCents - ht, commission, frais, net: ht - commission - frais };
}
