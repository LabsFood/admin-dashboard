"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, useApiBlob, useApiFetch } from "./client";
import { SESSION_INVOICE_FIELD_ERRORS } from "./session-invoices";

/* ─────────────────────────────────────────────────────────────────────────────
   Factures d'abonnement des batch cookers (MajorD, 22/12/2026).

   Une facture par paiement. En attendant la plateforme agréée de facturation
   électronique, l'admin téléverse le PDF ; le batch cooker le trouve à côté de
   son relevé du mois.
   ───────────────────────────────────────────────────────────────────────────── */

const CLE = ["admin", "factures-abonnement"] as const;

export interface SubscriptionInvoiceItem {
  id: string;
  chefProfileId: string;
  chefName: string;
  tierLabel: string;
  plan: "committed" | "monthly";
  paidAt: string;
  periodStart: string | null;
  amountHtCents: number;
  amountVatCents: number;
  vatRateBps: number;
  amountTtcCents: number;
  /** `uploaded: false` : émise par la plateforme, elle ne se remplace pas. */
  invoice: {
    invoiceNumber: string;
    invoiceDate: string | null;
    uploaded: boolean;
  } | null;
}

export interface SubscriptionInvoices {
  /** `generated` : ce serveur émet lui-même les factures, rien à téléverser. */
  invoicingMode: "upload" | "generated";
  /** `AAAA-MM`. */
  month: string;
  months: { month: string; missing: number }[];
  /** Factures manquantes, tous mois confondus. */
  missing: number;
  items: SubscriptionInvoiceItem[];
}

/** Sans mois : le dernier qui a un paiement. */
export function useSubscriptionInvoices(month?: string) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, month ?? "dernier"],
    queryFn: () =>
      apiFetch<SubscriptionInvoices>(
        `/admin/subscription-invoices${month ? `?month=${month}` : ""}`,
      ),
  });
}

/** Les trois temps d'un dépôt : lien signé, envoi du PDF, enregistrement. */
export function useUploadSubscriptionInvoice() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      file,
      invoiceNumber,
      invoiceDate,
    }: {
      id: string;
      file: File;
      invoiceNumber: string;
      invoiceDate: string;
    }) => {
      const base = `/admin/subscription-invoices/${id}`;
      const signed = await apiFetch<{
        uploadId: string;
        url: string;
        headers: Record<string, string>;
      }>(`${base}/upload-url`, {
        method: "POST",
        body: { contentType: file.type, sizeBytes: file.size },
      });
      const res = await fetch(signed.url, {
        method: "PUT",
        headers: signed.headers,
        body: file,
      });
      if (!res.ok) throw new ApiError(res.status, "L'envoi du PDF a échoué.");
      return apiFetch<{ invoiceNumber: string; replaced: boolean }>(base, {
        method: "PUT",
        body: { uploadId: signed.uploadId, invoiceNumber, invoiceDate },
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: CLE }),
  });
}

/** Ouvre le PDF dans un onglet. */
export function useOpenSubscriptionInvoice() {
  const apiBlob = useApiBlob();
  return useMutation({
    mutationFn: async (id: string) => {
      const pdf = await apiBlob(`/admin/subscription-invoices/${id}/pdf`);
      const url = URL.createObjectURL(pdf);
      window.open(url, "_blank", "noopener");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    },
  });
}

/** Ce que veut dire chaque refus de `SUBSCRIPTION_INVOICE_INVALID`, champ par champ. */
export const SUBSCRIPTION_INVOICE_FIELD_ERRORS: Record<string, string> = {
  ...SESSION_INVOICE_FIELD_ERRORS,
  RESERVED: "Les numéros LF-ABO sont réservés aux factures de la plateforme.",
  IN_THE_FUTURE: "Pas de date dans le futur.",
  BEFORE_SERVICE: "Pas avant le début du mois payé.",
};
