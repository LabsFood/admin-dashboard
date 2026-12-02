"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiFetch } from "./client";
import type { PageMeta } from "./bookings";

/* ─────────────────────────────────────────────────────────────────────────────
   Les avis clients (FLOW-06, CGU art. 9).

   Un avis est publié d'office : la prestation réalisée qu'il note en est la
   vérification. La console ne le relit pas avant, elle tranche les
   **signalements** du batch cooker : maintenir, ou masquer avec un des motifs
   que les CGU permettent. Un avis masqué sort de la note. L'auteur et le batch
   cooker reçoivent la décision par e-mail ; tout est journalisé par l'API.
   ───────────────────────────────────────────────────────────────────────────── */

export const HIDE_REASONS = {
  illicit: "Contenu manifestement illicite",
  defamation: "Propos diffamatoires",
  off_topic: "Contenu étranger à la prestation",
  personal_data: "Données personnelles",
  abusive: "Propos injurieux",
} as const;
export type HideReason = keyof typeof HIDE_REASONS;
export type ReportReason = Exclude<HideReason, "illicit">;

export interface AdminReview {
  id: string;
  rating: number;
  comment: string | null;
  authorFirstName: string;
  prestationDate: string;
  createdAt: string;
  status: "published" | "hidden";
  reply: { body: string; createdAt: string } | null;
  report: {
    reason: ReportReason;
    detail: string | null;
    createdAt: string;
    decidedAt: string | null;
  } | null;
  chefProfileId: string;
  chefName: string;
  bookingId: string;
  bookingReference: string | null;
  moderation: { decidedAt: string; reason: HideReason | null; note: string | null } | null;
}

export interface ReviewStats {
  averageRating: number | null;
  published: number;
  hidden: number;
  reported: number;
}

export type ReviewFilter = "reported" | "published" | "hidden" | "all";

const KEY = ["admin", "reviews"] as const;

/** `GET /admin/reviews` — `reported` : signalés et pas encore tranchés. */
export function useAdminReviews(filter: ReviewFilter, page = 1) {
  const apiFetch = useApiFetch();
  const qs = new URLSearchParams({ page: String(page), limit: "20" });
  if (filter !== "all") qs.set("filter", filter);
  return useQuery({
    queryKey: [...KEY, filter, page],
    queryFn: () =>
      apiFetch<{ data: AdminReview[]; meta: PageMeta; stats: ReviewStats }>(
        `/admin/reviews?${qs.toString()}`,
      ),
  });
}

/** `PATCH /admin/reviews/{id}/moderation` — masquer exige un motif. */
export function useModerateReview() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...body
    }: {
      id: string;
      decision: "keep" | "hide";
      reason?: HideReason;
      note?: string;
    }) =>
      apiFetch<AdminReview>(`/admin/reviews/${id}/moderation`, {
        method: "PATCH",
        body,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
