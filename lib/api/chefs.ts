"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BadgeTone } from "@/components/ui/Badge";
import { useApiFetch } from "./client";

/* ─────────────────────────────────────────────────────────────────────────────
   Les batch cookers.

   La liste de tous les comptes batch cooker de la plateforme, approuvés ou non,
   y compris ceux qui n'ont jamais déposé de candidature. Elle vient de
   `/admin/chefs`, plus des candidatures approuvées comme avant.

   L'identifiant est celui de la **page batch cooker** (`chefProfile.id`) : le
   même que prennent `/admin/chefs/{id}/dishes`, `/menus` et `/verification`.
   Ce n'est ni l'identifiant du compte (`userId`) ni celui de la candidature.

   Lecture seule. Mettre en ligne se fait par `useSetChefVerification`,
   approuver par la candidature.
   ───────────────────────────────────────────────────────────────────────────── */

/** Où en est un batch cooker. Chacun est dans un seul état, calculé par l'API. */
export type ChefState = "online" | "offline" | "suspended" | "pending";

/** `verified` : le réseau, soit les trois premiers états réunis. */
export type ChefStateFilter = ChefState | "verified";

export type ChefSort = "recent" | "name";

/**
 * Les quatre paliers. Des codes neutres : leurs noms, commissions et abonnements
 * se règlent dans Finances › Paliers, sans déploiement.
 */
export const CHEF_TIERS = ["tier_1", "tier_2", "tier_3", "tier_4"] as const;
export type ChefTier = (typeof CHEF_TIERS)[number];

/** `committed` : engagé 12 mois. `monthly` : sans engagement. */
export type SubscriptionPlan = "committed" | "monthly";

export interface AdminChef {
  /** Identifiant de la page batch cooker. */
  id: string;
  /** Identifiant du compte : pour lui écrire, ou l'affecter à une demande. */
  userId: string;
  displayName: string;
  fullName: string | null;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  city: string | null;
  state: ChefState;
  isVerified: boolean;
  isActive: boolean;
  autoSuspendedAt: string | null;
  /** En ligne sur la foi d'un document de remplacement que personne n'a relu. */
  reactivatedPendingReview: boolean;
  /**
   * Pièces envoyées que personne n'a encore regardées. Une fois approuvé, le
   * batch cooker sort des candidatures : un renouvellement se vérifie d'ici.
   * Absent d'une API antérieure.
   */
  pendingDocuments?: number;
  /** Absent d'une API antérieure aux paliers. */
  tier?: ChefTier;
  /** Le nom réglé dans Finances › Paliers. */
  tierLabel?: string;
  /** Mise en pause par le batch cooker lui-même ; `state` vaut alors `offline`. */
  pausedAt?: string | null;
  /** La formule choisie. `billed` : il paie son abonnement par carte. */
  subscription?: { plan: SubscriptionPlan | null; billed: boolean };
  /** Compte bloqué par l'équipe : hors ligne, quel que soit `state`. */
  blockedAt?: string | null;
  blockedReason?: string | null;
  regions: { code: string; label: string }[];
  /** `null` : compte sans candidature (antérieur au parcours, ou créé à la main). */
  application: { id: string; reference: string; status: string } | null;
  counts: {
    publishedDishes: number;
    publishedMenus: number;
    /** Réservations en attente ou confirmées. */
    upcomingBookings: number;
    completedBookings: number;
  };
  createdAt: string;
  /** CGV art. 3.2 : toutes les informations légales sont renseignées. */
  legalIdentityComplete?: boolean;
}

export interface AdminChefDetail extends AdminChef {
  bio: string | null;
  serviceRadiusKm: number;
  sapPath: string | null;
  sapDeclarationNumber: string | null;
  /** Rendus depuis le 24/10 : la fiche peut enfin relire ce qu'elle écrit. */
  urssafTiersPrestationStatus?: "not_started" | "pending" | "active" | null;
  zones: {
    regionCode: string;
    regionLabel: string;
    scope: "region" | "cities";
    /**
     * Des objets depuis le 25/10, tels qu'enregistrés : ce qui est lu repart
     * tel quel vers `PATCH …/zones`. `dept` et `insee` manquent sur une zone
     * déclarée avant que la candidature ne les exige.
     */
    cities: { name: string; dept: string | null; insee: string | null }[];
  }[];
  payoutsConnected: boolean;
  /** Les reports qu'il a demandés et qui ont été acceptés, sur 12 mois (17/12). Sans effet automatique. */
  reschedules12Months?: { standard: number; late: number };
  /** CGV art. 3.2 : l'identité légale et ce qui manque. */
  legalIdentity?: import("./contract").ChefLegalIdentity;
  calendarConnected: boolean;
  application:
    | (NonNullable<AdminChef["application"]> & {
        submittedAt: string;
        decidedAt: string | null;
      })
    | null;
}

export type ChefCounts = Record<ChefState | "all", number>;

interface ChefPage {
  data: AdminChef[];
  meta: {
    page: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export const CHEF_STATE_LABEL: Record<ChefState, string> = {
  online: "En ligne",
  offline: "Hors ligne",
  suspended: "Suspendu",
  pending: "En attente",
};

export const CHEF_STATE_TONE: Record<ChefState, BadgeTone> = {
  online: "success",
  offline: "neutral",
  suspended: "danger",
  pending: "warning",
};

/** Ce que l'état veut dire pour quelqu'un qui cherche à réserver. */
export const CHEF_STATE_HELP: Record<ChefState, string> = {
  online: "Vitrine en ligne : les clients peuvent le réserver.",
  offline:
    "Approuvé mais invisible : aucun client ne peut le réserver tant que sa vitrine n'est pas mise en ligne.",
  suspended:
    "Mis hors ligne automatiquement : un document obligatoire a expiré. Le dépôt d'une version à jour le remet en ligne.",
  pending: "Compte créé, candidature pas encore approuvée.",
};

const ROOT = ["admin", "chefs"] as const;

export interface ChefListParams {
  q?: string;
  state?: ChefStateFilter;
  region?: string;
  sort?: ChefSort;
  page?: number;
  limit?: number;
  enabled?: boolean;
}

/** `GET /admin/chefs` — recherche, filtres et tri faits par l'API. */
export function useAdminChefs({
  q,
  state,
  region,
  sort,
  page,
  limit,
  enabled,
}: ChefListParams = {}) {
  const apiFetch = useApiFetch();
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (state) params.set("state", state);
  if (region) params.set("region", region);
  if (sort) params.set("sort", sort);
  if (page) params.set("page", String(page));
  if (limit) params.set("limit", String(limit));
  const qs = params.toString();

  return useQuery({
    queryKey: [...ROOT, "list", qs],
    queryFn: () => apiFetch<ChefPage>(`/admin/chefs${qs ? `?${qs}` : ""}`),
    enabled: enabled ?? true,
    // Pendant qu'on tape ou qu'on change de page, la liste précédente reste
    // affichée au lieu de clignoter.
    placeholderData: keepPreviousData,
  });
}

/** `GET /admin/chefs/counts` — le nombre de batch cookers par état. */
export function useAdminChefCounts() {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...ROOT, "counts"],
    queryFn: () => apiFetch<ChefCounts>("/admin/chefs/counts"),
  });
}

/** `GET /admin/chefs/{id}` — `id` est l'identifiant de la page batch cooker. */
export function useAdminChef(id: string | undefined) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...ROOT, "detail", id],
    queryFn: () => apiFetch<AdminChefDetail>(`/admin/chefs/${id}`),
    enabled: !!id,
  });
}

/** Un client du batch cooker, et qui l'a amené. */
export interface ChefClientOrigin {
  clientId: string;
  fullName: string | null;
  email: string;
  /** `true` : amené par le batch cooker. `false` : venu par la vitrine. */
  ownClient: boolean;
  since: string | null;
}

const originKey = (chefId: string) => [...ROOT, "own-clients", chefId] as const;

/** `GET /admin/chefs/{id}/own-clients` — ses clients, par nom. */
export function useChefClientOrigins(chefId: string) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: originKey(chefId),
    queryFn: () => apiFetch<ChefClientOrigin[]>(`/admin/chefs/${chefId}/own-clients`),
  });
}

/** `PUT|DELETE /admin/chefs/{id}/own-clients/{clientId}` — tracé ; vaut pour la suite. */
export function useSetChefClientOrigin(chefId: string) {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ clientId, ownClient }: { clientId: string; ownClient: boolean }) =>
      apiFetch<ChefClientOrigin[]>(`/admin/chefs/${chefId}/own-clients/${clientId}`, {
        method: ownClient ? "PUT" : "DELETE",
      }),
    onSuccess: (list) => qc.setQueryData(originKey(chefId), list),
  });
}

/** La clé à invalider quand l'état d'un batch cooker vient de changer. */
export const ADMIN_CHEFS_KEY = ROOT;
