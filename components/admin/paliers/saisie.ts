import { GRID_TIERS, type GridTier, type TierGrid, type TierGridSetting, type TierPrice } from "@/lib/api/admin";
import { CHEF_TIERS, type ChefTier } from "@/lib/api/chefs";

/* La saisie de la grille : du texte à l'écran, des points de base et des centimes à l'envoi. */

/** Les bornes de l'API (`GRID_BOUNDS`), dans l'unité affichée. */
export const BORNES = {
  commission: { min: 5, max: 50 },
  prix: { min: 0, max: 1000 },
  tva: { min: 0, max: 30 },
  jours: { min: 0, max: 365 },
} as const;

export const CHAMPS_PRIX = [
  "showcaseCommissionBps",
  "ownClientCommissionBps",
  "committedMonthlyTtcCents",
  "monthlyTtcCents",
] as const satisfies readonly (keyof TierPrice)[];

export interface Brouillon {
  noms: Record<ChefTier, string>;
  prix: Record<GridTier, Record<keyof TierPrice, string>>;
  jours: string;
  bienvenue: string;
  tva: string;
}

const texte = (centiemes: number, decimales = 0) =>
  (centiemes / 100).toLocaleString("fr-FR", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: 2,
    useGrouping: false,
  });

export const estCommission = (champ: keyof TierPrice) => champ.endsWith("Bps");

export function versBrouillon(g: TierGridSetting): Brouillon {
  const ligne = (t: GridTier) =>
    Object.fromEntries(
      CHAMPS_PRIX.map((c) => [c, texte(g.tiers[t][c], estCommission(c) ? 0 : 2)]),
    ) as Record<keyof TierPrice, string>;
  return {
    noms: { ...g.labels },
    prix: { tier_1: ligne("tier_1"), tier_2: ligne("tier_2"), tier_3: ligne("tier_3") },
    jours: String(g.welcome.days),
    bienvenue: texte(g.welcome.commissionBps),
    tva: texte(g.subscriptionVatRateBps),
  };
}

/** Un nombre saisi (« 29,99 ») en centièmes ; `null` s'il est illisible ou hors bornes. */
export function centiemes(saisie: string, b: { min: number; max: number }): number | null {
  const t = saisie.trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const v = Math.round(Number(t) * 100);
  return v >= b.min * 100 && v <= b.max * 100 ? v : null;
}

export const jours = (saisie: string): number | null =>
  /^\d{1,3}$/.test(saisie.trim()) && Number(saisie) <= BORNES.jours.max ? Number(saisie) : null;

export const lire = (champ: keyof TierPrice, saisie: string) =>
  centiemes(saisie, estCommission(champ) ? BORNES.commission : BORNES.prix);

/** Sans engagement, un mois coûte au moins le prix engagé. */
export function mensuelTropBas(b: Brouillon, t: GridTier): boolean {
  const engage = lire("committedMonthlyTtcCents", b.prix[t].committedMonthlyTtcCents);
  const libre = lire("monthlyTtcCents", b.prix[t].monthlyTtcCents);
  return engage !== null && libre !== null && libre < engage;
}

/** La grille à envoyer, ou `null` tant qu'un champ ne va pas. */
export function versGrille(b: Brouillon, active: boolean): TierGrid | null {
  const days = jours(b.jours);
  const commissionBps = centiemes(b.bienvenue, BORNES.commission);
  const subscriptionVatRateBps = centiemes(b.tva, BORNES.tva);
  if (days === null || commissionBps === null || subscriptionVatRateBps === null) return null;

  const tiers = {} as Record<GridTier, TierPrice>;
  for (const t of GRID_TIERS) {
    const prix = {} as TierPrice;
    for (const c of CHAMPS_PRIX) {
      const v = lire(c, b.prix[t][c]);
      if (v === null) return null;
      prix[c] = v;
    }
    if (mensuelTropBas(b, t)) return null;
    tiers[t] = prix;
  }
  return { active, welcome: { days, commissionBps }, subscriptionVatRateBps, tiers };
}

/** Ce que l'API a en ce moment, sans ce qu'elle ajoute à la lecture. */
export const grilleSeule = (g: TierGridSetting): TierGrid => ({
  active: g.active,
  welcome: g.welcome,
  subscriptionVatRateBps: g.subscriptionVatRateBps,
  tiers: g.tiers,
});

export const nomsComplets = (b: Brouillon) => CHEF_TIERS.every((t) => b.noms[t].trim());

/** Le HT et la TVA d'un prix TTC, au centime. */
export function detailTtc(ttcCents: number, tvaBps: number) {
  const ht = Math.round((ttcCents * 10_000) / (10_000 + tvaBps));
  return { ht, tva: ttcCents - ht };
}

export const euros = (cents: number) =>
  (cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

export const pourcent = (bps: number) =>
  `${(bps / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} %`;

export const batchCookers = (n: number) => `${n} batch cooker${n > 1 ? "s" : ""}`;
