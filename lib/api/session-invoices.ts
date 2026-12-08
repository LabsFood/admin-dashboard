"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, useApiFetch } from "./client";

/* ─────────────────────────────────────────────────────────────────────────────
   Factures de séance (`INVOICING_MODE=upload`, depuis le 08/12/2026).

   Tant que la facturation ne passe pas par une API, la plateforme n'émet plus
   de facture : l'admin téléverse le PDF de chaque séance, quel que soit le
   moyen de paiement, avec son numéro et sa date. Le montant est celui de la
   réservation. Le client la retrouve dans « Mes factures » et reçoit un email ;
   une demande d'avance immédiate qui l'attendait part aussitôt à l'URSSAF.

   Remplacer reste possible, tracé dans l'audit, jusqu'à ce que l'URSSAF ait
   reçu la facture (`locked`).
   ───────────────────────────────────────────────────────────────────────────── */

const CLE = ["admin", "factures-seance"] as const;

export interface SessionInvoice {
  invoiceNumber: string;
  /** `AAAA-MM-JJ`. */
  invoiceDate: string;
  amountTtcCents: number;
  uploadedAt: string;
  /** L'URSSAF l'a reçue dans une demande de paiement : plus remplaçable. */
  locked: boolean;
}

export interface SessionInvoiceState {
  /** `generated` : ce serveur émet encore les factures, rien à téléverser. */
  invoicingMode: "upload" | "generated";
  invoice: SessionInvoice | null;
}

export interface MissingSessionInvoice {
  bookingId: string;
  reference: string;
  startsAt: string;
  amountTtcCents: number;
  clientName: string;
  chefName: string;
  methods: string[];
  /** Une demande d'avance immédiate attend cette facture pour partir. */
  urssafWaiting: boolean;
}

export function useSessionInvoice(bookingId: string) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, bookingId],
    queryFn: () =>
      apiFetch<SessionInvoiceState>(
        `/admin/bookings/${bookingId}/session-invoice`,
      ),
  });
}

export function useMissingSessionInvoices() {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, "manquantes"],
    queryFn: () =>
      apiFetch<MissingSessionInvoice[]>("/admin/session-invoices/missing"),
  });
}

/** Les trois temps d'un dépôt : lien signé, envoi du PDF, enregistrement. */
export function useUploadSessionInvoice() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      bookingId,
      file,
      invoiceNumber,
      invoiceDate,
    }: {
      bookingId: string;
      file: File;
      invoiceNumber: string;
      invoiceDate: string;
    }) => {
      const base = `/admin/bookings/${bookingId}/session-invoice`;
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
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CLE });
      // Une demande d'avance immédiate a pu partir à l'URSSAF.
      qc.invalidateQueries({ queryKey: ["admin", "argent"] });
    },
  });
}

/** Ouvre le PDF (lien signé de 5 minutes). */
export function useOpenSessionInvoice() {
  const apiFetch = useApiFetch();
  return useMutation({
    mutationFn: async (bookingId: string) => {
      const { url } = await apiFetch<{ url: string }>(
        `/admin/bookings/${bookingId}/session-invoice/download-url`,
      );
      window.open(url, "_blank", "noopener");
    },
  });
}

/** Ce que veut dire chaque refus de `SESSION_INVOICE_INVALID`, champ par champ. */
export const SESSION_INVOICE_FIELD_ERRORS: Record<string, string> = {
  REQUIRED: "Obligatoire.",
  TOO_LONG: "32 caractères au plus.",
  INVALID_CHARACTERS:
    "Lettres, chiffres et . _ / - seulement, sans espace ni accent.",
  INVALID_DATE: "Date invalide.",
  IN_THE_FUTURE: "Pas de date dans le futur : l'URSSAF la refuserait.",
  BEFORE_SERVICE: "Pas avant le jour de la séance : l'URSSAF la refuserait.",
};
