"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiFetch } from "./client";

/* ─────────────────────────────────────────────────────────────────────────────
   L'argent rendu après un paiement : remboursement, reprise par l'URSSAF,
   contestation bancaire (MajorD, 27/12/2026).

   Un remboursement réduit toujours la part du batch cooker dans la même
   proportion. L'API le fait elle-même quand elle le peut ; ce qui reste à la
   main (un avoir à émettre, une part déjà versée) se note ici.
   ───────────────────────────────────────────────────────────────────────────── */

const CLE = ["admin", "remboursements"] as const;

export interface PaymentIncident {
  id: string;
  kind: "refund" | "reprise" | "dispute";
  /** TTC. */
  amountCents: number;
  /** `null` pour un abonnement de batch cooker : sa TVA est sur sa facture. */
  vatRateBps: number | null;
  amountHtCents: number | null;
  amountVatCents: number | null;
  /** Une contestation : `open`, `won` ou `lost`. Le reste est `closed`. */
  status: "open" | "won" | "lost" | "closed";
  chefShareCents: number;
  recoveryStatus: "none" | "recovered" | "pending";
  recoveryReference: string | null;
  creditNoteNumber: string | null;
  creditNoteDue: boolean;
  createdAt: string;
  chef: { id: string; name: string | null };
  booking: { id: string; reference: string | null; clientName: string | null } | null;
}

export interface PaymentIncidents {
  /** Ce qui attend l'équipe, sur toute la base. */
  openCount: number;
  items: PaymentIncident[];
}

/** Ce qui attend encore l'équipe : une réponse, un avoir ou une part à récupérer. */
export const aRegulariser = (i: PaymentIncident) =>
  i.status === "open" || i.creditNoteDue || i.recoveryStatus === "pending";

/** `GET /admin/payment-incidents` — les 200 plus récents. */
export function usePaymentIncidents(
  filter: "open" | "all",
  { refetchInterval }: { refetchInterval?: number } = {},
) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, filter],
    queryFn: () => apiFetch<PaymentIncidents>(`/admin/payment-incidents?filter=${filter}`),
    refetchInterval,
  });
}

/** `PATCH /admin/payment-incidents/{id}` — le numéro de l'avoir, ou la part récupérée. */
export function useUpdatePaymentIncident() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...body
    }: {
      id: string;
      creditNoteNumber?: string;
      recoveryReference?: string;
    }) => apiFetch<PaymentIncident>(`/admin/payment-incidents/${id}`, { method: "PATCH", body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: CLE }),
  });
}
