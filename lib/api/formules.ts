"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiFetch } from "./client";

/* ─────────────────────────────────────────────────────────────────────────────
   Les formules — la table `service_offers`, rien d'autre (MajorD, 08/12).

   Chaque batch cooker vend ses propres formules : une durée, un nombre de plats,
   des personnes comprises, un prix TTC. L'ancienne table `formules` servait à la
   démo : la console ne la lit plus.

   - `GET /admin/service-offers` : toutes les formules, avec le batch cooker, le
     nombre de réservations et le chiffre d'affaires (TTC, HT, TVA au taux donné
     par l'API, jamais codé ici).
   - `GET /admin/service-offers/summary` : les batch cookers en ligne qu'aucun
     client ne peut réserver, faute de formule active.
   - `POST`, `PATCH /{id}`, `DELETE /{id}` : l'équipe ajoute, corrige ou retire
     une formule pour un batch cooker. L'API journalise et le prévient.
   ───────────────────────────────────────────────────────────────────────────── */

export interface ChefFormule {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  /** Centimes, TTC. */
  priceCents: number;
  /** Centimes, HT, au taux `vatRateBps`. */
  priceHtCents?: number;
  /** Le taux de TVA de la prestation, en points de base (1000 = 10 %). */
  vatRateBps?: number;
  currency: string;
  shoppingIncluded: boolean;
  shoppingFeeCents: number;
  mealsIncluded?: number | null;
  includedPersons?: number | null;
  extraPersonCents?: number | null;
  /** Ce qui s'applique : réglé par le batch cooker, sinon la règle des réservations (29/11). */
  supplements?: {
    includedPersons: number;
    extraPersonCents: number;
    /** `null` : portions libres. */
    includedPortions: number | null;
    extraPortionCents: number;
  };
  active: boolean;
  chef: { id: string; displayName: string };
  bookingsCount: number;
  /** Réservations non annulées, payées ou à payer. Centimes. */
  revenue?: { ttcCents: number; htCents: number; vatCents: number };
}

/** Ce que l'équipe envoie pour créer ou corriger une formule. */
export interface ChefFormuleInput {
  name?: string;
  durationMinutes?: number;
  priceCents?: number;
  mealsIncluded?: number;
  includedPersons?: number | null;
  extraPersonCents?: number | null;
  shoppingIncluded?: boolean;
  shoppingFeeCents?: number;
  active?: boolean;
}

export interface FormulesSummary {
  chefsWithoutActiveOffer: { id: string; displayName: string }[];
}

const OFFERS = ["admin", "service-offers"] as const;

export function useChefFormules() {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: OFFERS,
    queryFn: () => apiFetch<ChefFormule[]>("/admin/service-offers"),
    staleTime: 60 * 1000,
  });
}

export function useFormulesSummary() {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...OFFERS, "summary"],
    queryFn: () => apiFetch<FormulesSummary>("/admin/service-offers/summary"),
    staleTime: 60 * 1000,
  });
}

/** Après un changement : la liste, le résumé et la répartition du tableau de bord. */
function useInvalidate() {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: OFFERS }),
      qc.invalidateQueries({ queryKey: ["admin", "dashboard"] }),
    ]);
}

export function useCreateChefFormule() {
  const apiFetch = useApiFetch();
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ chefProfileId, input }: { chefProfileId: string; input: ChefFormuleInput }) =>
      apiFetch<ChefFormule>("/admin/service-offers", {
        method: "POST",
        body: { chefProfileId, ...input },
      }),
    onSuccess: invalidate,
  });
}

export function useUpdateChefFormule() {
  const apiFetch = useApiFetch();
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ChefFormuleInput }) =>
      apiFetch<ChefFormule>(`/admin/service-offers/${id}`, { method: "PATCH", body: input }),
    onSuccess: invalidate,
  });
}

export function useDeleteChefFormule() {
  const apiFetch = useApiFetch();
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<void>(`/admin/service-offers/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}
