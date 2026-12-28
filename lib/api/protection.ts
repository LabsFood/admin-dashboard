"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiFetch } from "./client";
import type { Role } from "./types";

/* ─────────────────────────────────────────────────────────────────────────────
   La protection contre les robots (MajorD, 28/12).

   Trois gestes : activer le mode attaque (24 heures, puis il s'arrête seul),
   bloquer un compte, et accepter ou supprimer une candidature mise en attente
   pendant une attaque. Tout prend effet en 30 secondes au plus.
   ───────────────────────────────────────────────────────────────────────────── */

export type WatchKind = "refused" | "signUps" | "applications" | "contacts";

export interface Protection {
  attackMode: {
    active: boolean;
    since: string | null;
    until: string | null;
    /** L'admin qui l'a activé ; `null` si son compte n'existe plus. */
    by: string | null;
  };
  /** Depuis une heure, à côté du niveau qui envoie un e-mail à l'équipe. */
  lastHour: { counts: Record<WatchKind, number>; thresholds: Record<WatchKind, number> };
  heldApplications: number;
  blockedAccounts: number;
}

export interface HeldApplication {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  city: string | null;
  receivedAt: string;
}

export interface BlockedAccount {
  /** Identifiant du compte (`users.id`). */
  id: string;
  fullName: string | null;
  email: string;
  role: Role;
  blockedAt: string;
  blockedReason: string | null;
  /** `null` pour un client. */
  chefProfileId: string | null;
}

interface Page<T> {
  data: T[];
  meta: { page: number; total: number; totalPages: number };
}

const ROOT = ["admin", "protection"] as const;
const REFRESH_MS = 60 * 1000;

export function useProtection({ enabled = true }: { enabled?: boolean } = {}) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...ROOT, "overview"],
    queryFn: () => apiFetch<Protection>("/admin/protection"),
    enabled,
    refetchInterval: REFRESH_MS,
  });
}

export function useHeldApplications(page: number, limit: number) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...ROOT, "held", page, limit],
    queryFn: () =>
      apiFetch<Page<HeldApplication>>(`/admin/held-applications?page=${page}&limit=${limit}`),
    placeholderData: (avant) => avant,
    refetchInterval: REFRESH_MS,
  });
}

export function useBlockedAccounts(page: number, limit: number) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...ROOT, "blocked", page, limit],
    queryFn: () =>
      apiFetch<Page<BlockedAccount>>(`/admin/blocked-accounts?page=${page}&limit=${limit}`),
    placeholderData: (avant) => avant,
  });
}

export function useSetAttackMode() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (active: boolean) =>
      apiFetch<Protection>("/admin/protection/attack-mode", {
        method: "PUT",
        body: { active },
      }),
    onSuccess: (etat) => qc.setQueryData([...ROOT, "overview"], etat),
  });
}

/** Accepter : la candidature repart comme si elle venait d'arriver, avec son e-mail. */
export function useAcceptHeldApplication() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<{ invitation?: { delivered: boolean } }>(`/admin/held-applications/${id}/open`, {
        method: "POST",
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["chef-applications"] }),
    // Après un refus aussi : un autre admin a pu la traiter entre-temps.
    onSettled: () => qc.invalidateQueries({ queryKey: ROOT }),
  });
}

export function useDiscardHeldApplication() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<void>(`/admin/held-applications/${id}`, { method: "DELETE" }),
    onSettled: () => qc.invalidateQueries({ queryKey: ROOT }),
  });
}

/** Les écrans où un compte bloqué se voit. */
function useRelireComptes() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ROOT });
    qc.invalidateQueries({ queryKey: ["clients"] });
    qc.invalidateQueries({ queryKey: ["admin", "chefs"] });
  };
}

/** `userId` : l'identifiant du compte, pas celui de la page. */
export function useBlockAccount() {
  const apiFetch = useApiFetch();
  const relire = useRelireComptes();
  return useMutation({
    mutationFn: ({ userId, reason }: { userId: string; reason: string }) =>
      apiFetch<{ blockedAt: string; upcomingBookings: number }>(
        `/admin/users/${userId}/block`,
        { method: "POST", body: { reason } },
      ),
    onSuccess: relire,
  });
}

export function useUnblockAccount() {
  const apiFetch = useApiFetch();
  const relire = useRelireComptes();
  return useMutation({
    mutationFn: (userId: string) =>
      apiFetch<{ blockedAt: null }>(`/admin/users/${userId}/unblock`, { method: "POST" }),
    onSuccess: relire,
  });
}
