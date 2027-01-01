"use client";

import { useQuery } from "@tanstack/react-query";
import { useApiFetch } from "./client";

/* ─────────────────────────────────────────────────────────────────────────────
   Les chiffres de la console — `GET /admin/dashboard`.

   Deux choses à savoir avant de dessiner quoi que ce soit avec :

   1. **Il n'y a pas de période.** La route ne prend aucun paramètre et compte
      « across all bookings » : c'est un cumul depuis le premier jour. Pas de
      mois en cours, pas de mois précédent, donc pas de tendance. L'écran
      affichait « CA du mois +12 % » et une courbe sur sept mois : deux choses
      que l'API ne sait pas dire.

   2. **La réponse est une sortie brute de la base.** `_count._all`,
      `_sum.portions`, et des identifiants sans libellé : `topMeals` ne donne
      que `mealId`, dont le nom se retrouve avec `GET /admin/meals`. La
      répartition par formule (`serviceOfferSplit`, table `service_offers`)
      arrive nommée, avec son batch cooker. On normalise ici, une fois, pour
      que l'écran parle de plats et de formules et pas de `_sum`.
   ───────────────────────────────────────────────────────────────────────────── */

/** La réponse telle qu'elle arrive. */
interface RawDashboard {
  revenue?: {
    /** Centimes reçus des clients, remboursements déduits. */
    amountTtc?: number | null;
    amountHt?: number | null;
    /** Une ligne par taux de TVA. */
    vat?: { rateBps: number; amountVat: number }[] | null;
  } | null;
  sessionsByStatus?: { status?: string | null; _count?: { _all?: number } }[] | null;
  serviceOfferSplit?:
    | {
        serviceOfferId?: string | null;
        name?: string | null;
        chef?: { id?: string; displayName?: string | null } | null;
        custom?: boolean;
        count?: number;
      }[]
    | null;
  topMeals?: { mealId?: string | null; _sum?: { portions?: number | null } }[] | null;
}

export interface Tally {
  /** L'identifiant brut : c'est lui qui sert à retrouver un nom. */
  key: string;
  count: number;
}

export interface AdminFigures {
  /** Centimes reçus des clients, remboursements déduits, depuis l'ouverture. */
  revenueTtcCents: number | null;
  revenueHtCents: number | null;
  /** La TVA, un taux par ligne : les taux viennent des paiements. */
  revenueVat: { rateBps: number; amountCents: number }[];
  /** Réservations par statut, de la plus nombreuse à la moins. */
  sessionsByStatus: Tally[];
  /** Réservations par formule de batch cooker, la plus réservée d'abord. */
  formuleSplit: (Tally & { name: string })[];
  /** Les cinq plats les plus commandés, en portions. */
  topMeals: Tally[];
  /** Total des réservations, toutes périodes : la somme des statuts. */
  sessionsTotal: number;
}

const nombre = (v: unknown): number =>
  typeof v === "number" && Number.isFinite(v) ? v : 0;

function tallies(
  list: { _count?: { _all?: number }; _sum?: { portions?: number | null } }[] | null | undefined,
  cle: (x: Record<string, unknown>) => string | null | undefined,
): Tally[] {
  return (list ?? [])
    .map((x) => ({
      key: cle(x as Record<string, unknown>) ?? "",
      count: nombre(x._count?._all) || nombre(x._sum?.portions),
    }))
    .filter((t) => t.key !== "")
    .sort((a, b) => b.count - a.count);
}

function normalize(raw: RawDashboard | null | undefined): AdminFigures {
  const sessions = tallies(raw?.sessionsByStatus, (x) => x.status as string);
  return {
    revenueTtcCents: raw?.revenue?.amountTtc ?? null,
    revenueHtCents: raw?.revenue?.amountHt ?? null,
    revenueVat: (raw?.revenue?.vat ?? []).map((v) => ({
      rateBps: v.rateBps,
      amountCents: v.amountVat,
    })),
    sessionsByStatus: sessions,
    formuleSplit: (raw?.serviceOfferSplit ?? [])
      .map((s) => ({
        key: s.serviceOfferId ?? "sur-mesure",
        // Le sur-mesure regroupe tous les batch cookers : sans nom de batch cooker.
        name: s.custom
          ? "Sur-mesure"
          : [s.name, s.chef?.displayName].filter(Boolean).join(" · ") || "Formule",
        count: nombre(s.count),
      }))
      .filter((s) => s.count > 0)
      .sort((a, b) => b.count - a.count),
    topMeals: tallies(raw?.topMeals, (x) => x.mealId as string),
    sessionsTotal: sessions.reduce((n, s) => n + s.count, 0),
  };
}

export function useAdminDashboard({ enabled }: { enabled?: boolean } = {}) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: async () => normalize(await apiFetch<RawDashboard>("/admin/dashboard")),
    enabled: enabled ?? true,
    staleTime: 60_000,
  });
}

/* ── Les statuts de réservation, dits en français ──────────────────────────── */

/**
 * Les statuts que la base utilise. La liste n'est pas documentée : on nomme
 * ceux qu'on a vus et on laisse passer les autres tels quels, plutôt que de
 * les cacher ou de les traduire au hasard.
 */
export const bookingStatusLabel: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  shopping: "Courses en cours",
  cooking: "En cuisine",
  completed: "Terminée",
  cancelled: "Annulée",
  refunded: "Remboursée",
};

export const bookingStatusText = (code: string) =>
  bookingStatusLabel[code] ?? code;
