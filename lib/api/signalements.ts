"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiFetch } from "./client";
import type { BookingStatus } from "./bookings";

/* ─────────────────────────────────────────────────────────────────────────────
   Les signalements des batch cookers (06/12, N° 2a).

   Depuis « Signaler un problème » de sa prestation, un batch cooker dit ce qui
   s'est passé : faite mais pas pointée, client absent, empêchement… L'équipe
   tranche ici :

   - `completed` passe la prestation en réalisée ;
   - `cancelled` l'annule ;
   - `dismissed` classe le signalement sans toucher la prestation.

   Les deux premiers passent par le même changement de statut que
   `PATCH /admin/bookings/{id}` : client et batch cooker sont prévenus. Si ce
   changement est refusé, le signalement reste ouvert.
   ───────────────────────────────────────────────────────────────────────────── */

export type IssueResolution = "completed" | "cancelled" | "dismissed";
export type IssueState = "open" | "resolved" | "all";

export interface BookingIssue {
  id: string;
  reason: string;
  reasonLabel: string;
  details: string | null;
  createdAt: string;
  resolution: IssueResolution | null;
  resolvedAt: string | null;
  booking: {
    id: string;
    reference: string | null;
    startsAt: string;
    endsAt: string;
    status: BookingStatus;
    client: { id: string; fullName: string | null };
    chef: { id: string; displayName: string | null; userId: string } | null;
  };
}

const ISSUES = ["admin", "bookings", "issues"] as const;

/** `GET /admin/bookings/issues` — ouverts par défaut, les plus récents d'abord. */
export function useBookingIssues(
  state: IssueState = "open",
  { enabled = true }: { enabled?: boolean } = {},
) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...ISSUES, state],
    queryFn: () =>
      apiFetch<{ data: BookingIssue[]; counts: { open: number } }>(
        `/admin/bookings/issues?state=${state}`,
      ),
    enabled,
    staleTime: 30_000,
  });
}

/** `POST /admin/bookings/issues/{id}/resolve` */
export function useResolveIssue() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, resolution }: { id: string; resolution: IssueResolution }) =>
      apiFetch<{ id: string; resolution: IssueResolution; resolvedAt: string }>(
        `/admin/bookings/issues/${id}/resolve`,
        { method: "POST", body: { resolution } },
      ),
    onSuccess: () => {
      // La prestation a pu changer de statut : la liste des réservations aussi.
      qc.invalidateQueries({ queryKey: ["admin", "bookings"] });
    },
  });
}

export const RESOLUTION_LABEL: Record<IssueResolution, string> = {
  completed: "Passée en réalisée",
  cancelled: "Prestation annulée",
  dismissed: "Classé sans suite",
};
