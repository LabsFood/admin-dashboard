"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, FileUp, Loader2, X } from "lucide-react";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage, errorFor } from "@/lib/api/errors";
import { centimes } from "@/lib/api/money";
import {
  SESSION_INVOICE_FIELD_ERRORS,
  useUploadSessionInvoice,
} from "@/lib/api/session-invoices";

/** Le jour de Paris, `AAAA-MM-JJ` : c'est lui que l'API compare. */
const jourParis = (d: Date) =>
  d.toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });

const MAX_BYTES = 10 * 1024 * 1024;

/**
 * Téléverser (ou remplacer) la facture d'une séance : le PDF, son numéro et sa
 * date, tels qu'imprimés. Le montant n'est pas saisi : c'est celui de la
 * réservation, que la boîte rappelle pour qu'on le compare au PDF.
 */
export default function SessionInvoiceDialog({
  booking,
  replacing = false,
  onClose,
}: {
  booking: {
    id: string;
    reference: string;
    startsAt?: string | null;
    amountTtcCents?: number | null;
  } | null;
  replacing?: boolean;
  onClose: () => void;
}) {
  const toast = useToast();
  const upload = useUploadSessionInvoice();
  const aujourdhui = jourParis(new Date());
  const [file, setFile] = useState<File | null>(null);
  const [numero, setNumero] = useState("");
  const [date, setDate] = useState(aujourdhui);

  if (!booking) return null;

  const fichierInvalide = file
    ? file.type !== "application/pdf"
      ? "Un PDF seulement."
      : file.size > MAX_BYTES
        ? "10 Mo au plus."
        : null
    : null;
  const pret = !!file && !fichierInvalide && numero.trim().length > 0 && !!date;
  const champ = (f: "invoiceNumber" | "invoiceDate") => {
    const e = errorFor(upload.error, f);
    return e ? (SESSION_INVOICE_FIELD_ERRORS[e.code] ?? e.code) : null;
  };
  const erreurGenerale =
    upload.error && !champ("invoiceNumber") && !champ("invoiceDate")
      ? adminErrorMessage(upload.error)
      : null;

  const fermer = () => {
    if (upload.isPending) return;
    upload.reset();
    setFile(null);
    setNumero("");
    setDate(aujourdhui);
    onClose();
  };

  const envoyer = () =>
    file &&
    upload.mutate(
      {
        bookingId: booking.id,
        file,
        invoiceNumber: numero.trim(),
        invoiceDate: date,
      },
      {
        onSuccess: (r) => {
          toast.success(
            r.replaced ? "Facture remplacée" : "Facture téléversée",
            "Le client la voit dans « Mes factures » et reçoit un email.",
          );
          fermer();
        },
      },
    );

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Facture de la séance"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-paper p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-lg font-bold text-navy">
            {replacing ? "Remplacer la facture" : "Téléverser la facture"} ·{" "}
            <span className="font-mono text-base">{booking.reference}</span>
          </h2>
          <button
            onClick={fermer}
            disabled={upload.isPending}
            aria-label="Fermer"
            className="text-ink-soft hover:text-navy"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-mid">
          Le numéro et la date tels qu’imprimés sur le PDF : ce sont eux que
          reçoit l’URSSAF pour une avance immédiate.
          {booking.amountTtcCents != null && (
            <>
              {" "}
              Montant de la réservation :{" "}
              <strong className="font-semibold text-navy tabular-nums">
                {centimes(booking.amountTtcCents)} TTC
              </strong>
              , à vérifier sur le PDF.
            </>
          )}
          {replacing && " L’ancienne facture reste dans l’audit."}
        </p>

        <label className="mt-4 block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
            PDF de la facture
          </span>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="input-base"
          />
          {fichierInvalide && (
            <span className="mt-1 block text-xs text-danger">
              {fichierInvalide}
            </span>
          )}
        </label>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
              Numéro
            </span>
            <input
              value={numero}
              onChange={(e) => setNumero(e.target.value.slice(0, 32))}
              placeholder="FA-2026-0042"
              className="input-base font-mono"
            />
            {champ("invoiceNumber") && (
              <span className="mt-1 block text-xs text-danger">
                {champ("invoiceNumber")}
              </span>
            )}
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
              Date
            </span>
            <input
              type="date"
              value={date}
              max={aujourdhui}
              min={
                booking.startsAt
                  ? jourParis(new Date(booking.startsAt))
                  : undefined
              }
              onChange={(e) => setDate(e.target.value)}
              className="input-base"
            />
            {champ("invoiceDate") && (
              <span className="mt-1 block text-xs text-danger">
                {champ("invoiceDate")}
              </span>
            )}
          </label>
        </div>

        {erreurGenerale && (
          <p
            role="alert"
            className="mt-3 flex items-start gap-2 text-[13px] text-danger"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {erreurGenerale}
          </p>
        )}

        <div className="mt-5 flex gap-2">
          <button
            onClick={envoyer}
            disabled={!pret || upload.isPending}
            className="btn btn-primary flex-1 justify-center"
          >
            {upload.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Envoi…
              </>
            ) : (
              <>
                <FileUp className="h-4 w-4" />
                {replacing ? "Remplacer la facture" : "Téléverser la facture"}
              </>
            )}
          </button>
          <button
            onClick={fermer}
            disabled={upload.isPending}
            className="btn btn-outline"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
