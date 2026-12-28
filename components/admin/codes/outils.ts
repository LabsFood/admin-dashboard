import type { BadgeTone } from "@/components/uistacks/badge";
import type {
  GiftCardState,
  PromoAudience,
  PromoKind,
  PromoState,
  ReferralTarget,
} from "@/lib/api/codes";

/* Libellés, formats et lecture des saisies de la page « Codes et cartes ». */

/** Avec un vrai signe moins : « − 13,64 € ». */
export const euros = (cents: number) => {
  const montant = (Math.abs(cents) / 100).toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${Math.round(cents) < 0 ? "−\u00a0" : ""}${montant}\u00a0€`;
};

export const pourcent = (bps: number) =>
  `${(bps / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 })}\u00a0%`;

/** 10 % · 15 €, comme le code l'annonce. */
export const reduction = (kind: PromoKind, value: number) =>
  kind === "amount"
    ? `${(value / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 })}\u00a0€`
    : pourcent(value);

export const surQuoi = (kind: PromoKind) =>
  kind === "commission" ? "de la commission" : "du total";

export const PUBLIC: Record<PromoAudience, string> = {
  new_clients: "Nouveaux clients",
  all_clients: "Tous les clients",
  new_chefs: "Nouveaux batch cookers",
};

export const ETAT_CODE: Record<PromoState, { label: string; tone: BadgeTone }> = {
  active: { label: "Actif", tone: "success" },
  scheduled: { label: "Programmé", tone: "info" },
  ended: { label: "Terminé", tone: "neutral" },
};

export const ETAT_CARTE: Record<GiftCardState, { label: string; tone: BadgeTone }> = {
  active: { label: "Active", tone: "success" },
  expiring: { label: "Expire bientôt", tone: "warning" },
  used: { label: "Utilisée", tone: "neutral" },
  expired: { label: "Expirée", tone: "neutral" },
  refunded: { label: "Remboursée", tone: "danger" },
};

export const PROFITEURS: Record<ReferralTarget, { qui: string; surQuoi: string }> = {
  clientReferee: { qui: "Client filleul", surQuoi: "Total TTC de sa première session" },
  clientSponsor: { qui: "Client parrain", surQuoi: "Total TTC d’une session par filleul" },
  chefReferee: { qui: "Batch cooker filleul", surQuoi: "Commission de sa première prestation" },
  chefSponsor: { qui: "Batch cooker parrain", surQuoi: "Commission d’une prestation par filleul" },
};
export const TAUX = Object.keys(PROFITEURS) as ReferralTarget[];

/** Un jour `AAAA-MM-JJ` ou un instant, à l'heure de Paris. */
const lu = (iso: string) => new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
const en = (iso: string, options: Intl.DateTimeFormatOptions) =>
  lu(iso)
    .toLocaleDateString("fr-FR", { timeZone: "Europe/Paris", ...options })
    .replace(/^1 /, "1er ");

/** 23 janvier 2027 */
export const jourLong = (iso: string) =>
  en(iso, { day: "numeric", month: "long", year: "numeric" });
/** 31 janvier */
export const jourMois = (iso: string) => en(iso, { day: "numeric", month: "long" });

/** « 4 au 31 janvier » et « 2027 », sur deux lignes. */
export function periode(du: string, au: string): { jours: string; annee: string } {
  const [anneeDu, moisDu] = du.split("-");
  const [anneeAu, moisAu] = au.split("-");
  const memeMois = anneeDu === anneeAu && moisDu === moisAu;
  const debut = memeMois ? en(du, { day: "numeric" }).replace(/^1$/, "1er") : jourMois(du);
  return {
    jours: `${debut} au ${jourMois(au)}`,
    annee: anneeDu === anneeAu ? anneeDu : `${anneeDu} à ${anneeAu}`,
  };
}

/** Aujourd'hui à Paris, `AAAA-MM-JJ`. */
export const aujourdhui = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });

/** « 12,5 » en centièmes (points de base, centimes) ; `null` si illisible. */
export function centiemes(saisie: string): number | null {
  const t = saisie.replace(/\s/g, "").replace(",", ".");
  return /^\d+(\.\d{1,2})?$/.test(t) ? Math.round(Number(t) * 100) : null;
}

export const enTexte = (v: number | null) =>
  v === null ? "" : (v / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2, useGrouping: false });

export const entier = (saisie: string): number | null =>
  /^\d{1,6}$/.test(saisie.trim()) ? Number(saisie.trim()) : null;

/** Ce que l'API garde d'un code : majuscules, sans accent ni espace. */
export const codePropre = (saisie: string) =>
  saisie
    .normalize("NFD")
    .replace(/[\u0300-\u036f\s]/g, "")
    .toUpperCase();
