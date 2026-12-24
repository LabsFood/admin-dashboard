"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useApiFetch } from "./client";
import type { ContactStatus } from "./contact";
import type { QuoteStatus } from "./quotes";
import type { EtatClient } from "./urssaf";

/* ─────────────────────────────────────────────────────────────────────────────
   `GET /admin/clients/{id}/overview` : tout ce que la console sait d'un client,
   en un appel. `id` est celui du profil, comme pour la fiche.

   Ni le texte des messages ni le dossier URSSAF n'y sont : leur lecture est
   tracée, elle se fait sur leur propre écran, au clic. Les réservations gardent
   leur route paginée (`useBookings({ clientId })`).
   ───────────────────────────────────────────────────────────────────────────── */

export type ClientTodoKind =
  | "invoice_missing"
  | "support_unread"
  | "contact_new"
  | "quote_needs_chef"
  | "issue_open"
  | "review_reported"
  | "cesu_to_confirm"
  | "cancellation_claim";

export interface ClientTodo {
  kind: ClientTodoKind;
  /** Réservation, conversation, message, demande, signalement ou avis, selon `kind`. */
  targetId: string;
  at: string;
  /** `invoice_missing` : une demande à l'URSSAF attend cette facture. */
  urssafWaiting?: boolean;
}

export interface ClientPayment {
  id: string;
  bookingId: string;
  at: string;
  purpose: "service" | "courses" | "cancellation_fee";
  custom: boolean;
  method: "cb" | "cesu" | "avance_immediate" | "carte_cadeau";
  status: "pending" | "succeeded" | "paid" | "failed" | "refunded" | "partially_refunded";
  amountTtcCents: number;
  /** `null` pour des courses avancées : leur TVA est celle du magasin. */
  amountHtCents: number | null;
  amountVatCents: number | null;
  vatRateBps: number | null;
  refundedCents: number;
  cesuStatus: "declared" | "confirmed" | "rejected" | null;
  /** `session` : le PDF téléversé (`id` = réservation) ; `payment` : émise par la plateforme. */
  invoice: { source: "session" | "payment"; id: string; number: string } | null;
}

export interface ClientOverview {
  userId: string;
  todo: ClientTodo[];
  payments: ClientPayment[];
  conversations: {
    id: string;
    type: "support" | "chef_client";
    chefName: string | null;
    lastMessageAt: string;
    unread: boolean;
    flagged: boolean;
  }[];
  contactMessages: {
    id: string;
    subject: string | null;
    status: ContactStatus;
    createdAt: string;
  }[];
  quotes: {
    id: string;
    title: string | null;
    persons: number | null;
    status: QuoteStatus;
    chefName: string | null;
    createdAt: string;
  }[];
  issues: {
    id: string;
    bookingId: string;
    reasonLabel: string;
    chefName: string | null;
    sessionAt: string;
    createdAt: string;
    resolvedAt: string | null;
  }[];
  reviews: {
    id: string;
    rating: number;
    status: "published" | "hidden";
    reportPending: boolean;
    chefName: string | null;
    sessionAt: string;
    createdAt: string;
  }[];
  urssaf: { state: EtatClient | "none"; registeredAt: string | null };
}

export function useClientOverview(clientProfileId: string) {
  const apiFetch = useApiFetch();
  return useQuery({
    // Sous « clients » : une correction du client relit aussi sa fiche complète.
    queryKey: ["clients", "overview", clientProfileId],
    queryFn: () => apiFetch<ClientOverview>(`/admin/clients/${clientProfileId}/overview`),
  });
}

/** Ouvre une facture, téléversée ou émise par la plateforme (lien signé de 5 minutes). */
export function useOpenClientInvoice() {
  const apiFetch = useApiFetch();
  return useMutation({
    mutationFn: async (invoice: NonNullable<ClientPayment["invoice"]>) => {
      const { url } = await apiFetch<{ url: string }>(
        invoice.source === "session"
          ? `/admin/bookings/${invoice.id}/session-invoice/download-url`
          : `/admin/payment-invoices/${invoice.id}/download-url`,
      );
      window.open(url, "_blank", "noopener");
    },
  });
}
