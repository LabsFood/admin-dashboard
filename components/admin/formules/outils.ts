import type { ChefFormule } from "@/lib/api/formules";
import { TAX_CREDIT_BPS } from "@/lib/api/quotes";
import { euros } from "@/lib/utils";

/* ─────────────────────────────────────────────────────────────────────────────
   Les formules des batch cookers : regroupement, montants, durées. Sans JSX.
   ───────────────────────────────────────────────────────────────────────────── */

/** Cinq éléments au plus par carte (MajorD, 08/12) : au-delà, on pagine. */
export const PAR_PAGE = 5;

export type Tri = "nom" | "prix" | "reservations";
export const TRIS: { id: Tri; label: string }[] = [
  { id: "nom", label: "Nom, de A à Z" },
  { id: "prix", label: "Prix, du plus bas" },
  { id: "reservations", label: "Les plus réservés" },
];

export interface Groupe {
  id: string;
  nom: string;
  offres: ChefFormule[];
  /** null : aucune formule active, personne ne peut le réserver. */
  min: number | null;
  max: number | null;
  reservations: number;
}

/**
 * Une ligne par batch cooker, ses formules actives d'abord puis de la moins chère
 * à la plus chère. `sansFormule` ajoute ceux qui n'en ont aucune : on doit pouvoir
 * leur en créer une.
 */
export function grouper(
  offres: ChefFormule[],
  sansFormule: { id: string; displayName: string }[] = [],
): Groupe[] {
  const parChef = new Map<string, { nom: string; offres: ChefFormule[] }>();
  for (const c of sansFormule) parChef.set(c.id, { nom: c.displayName, offres: [] });
  for (const o of offres) {
    const groupe = parChef.get(o.chef.id) ?? { nom: o.chef.displayName, offres: [] };
    groupe.offres.push(o);
    parChef.set(o.chef.id, groupe);
  }
  return [...parChef.entries()].map(([id, { nom, offres: siennes }]) => {
    // La fourchette dit ce qu'un client peut réserver : les formules actives seules.
    const prix = siennes.filter((o) => o.active).map((o) => o.priceCents);
    return {
      id,
      nom,
      offres: [...siennes].sort(
        (a, b) => Number(b.active) - Number(a.active) || a.priceCents - b.priceCents,
      ),
      min: prix.length > 0 ? Math.min(...prix) : null,
      max: prix.length > 0 ? Math.max(...prix) : null,
      reservations: siennes.reduce((n, o) => n + o.bookingsCount, 0),
    };
  });
}

export const eurosCents = (cents: number) =>
  Number.isInteger(cents / 100)
    ? euros(cents / 100)
    : `${(cents / 100).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

/** 1000 → « 10 % », 550 → « 5,5 % ». */
export const taux = (bps: number) => `${(bps / 100).toLocaleString("fr-FR")} %`;

/** Le HT d'un TTC, arrondi comme l'API (`htOf`). */
export const htDe = (ttcCents: number, vatRateBps: number) =>
  Math.round((Math.max(0, ttcCents) * 10_000) / (10_000 + Math.max(0, vatRateBps)));

/** Ce que le client paie une fois le crédit d'impôt reçu. */
export const apresCredit = (ttcCents: number) =>
  Math.round((ttcCents * (10_000 - TAX_CREDIT_BPS)) / 10_000);

/** 180 → « 3 h », 90 → « 1 h 30 », 45 → « 45 min ». */
export function duree(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, "0")}`;
}

/** La page `page` (à partir de 0) d'une liste, et combien il y en a. */
export function paginer<T>(liste: T[], page: number) {
  const pages = Math.max(1, Math.ceil(liste.length / PAR_PAGE));
  const courante = Math.min(page, pages - 1);
  return {
    items: liste.slice(courante * PAR_PAGE, (courante + 1) * PAR_PAGE),
    page: courante,
    pages,
    debut: liste.length === 0 ? 0 : courante * PAR_PAGE + 1,
    fin: Math.min(liste.length, (courante + 1) * PAR_PAGE),
  };
}
