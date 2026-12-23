"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Check, ExternalLink, Loader2, Send, X } from "lucide-react";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage, errorFor } from "@/lib/api/errors";
import { centimes } from "@/lib/api/money";
import {
  SESSION_INVOICE_FIELD_ERRORS,
  useUploadSessionInvoice,
} from "@/lib/api/session-invoices";
import { estUnPdf, lireMontant } from "@/lib/facture-pdf";
import { cn } from "@/lib/utils";

/** Le jour de Paris, `AAAA-MM-JJ` : c'est lui que l'API compare. */
const jourParis = (d: Date) =>
  d.toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });

const MAX_BYTES = 10 * 1024 * 1024;

/**
 * Téléverser (ou remplacer) la facture d'une séance : le PDF, son numéro et sa
 * date, tels qu'imprimés. Le client la reçoit aussitôt : la boîte contrôle donc
 * avant l'envoi (cahier du 23/12). Un vrai PDF, montré à côté, et le montant
 * recopié du PDF, qui doit être celui de la réservation. L'API garde ce dernier.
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
  /** `null` : pas encore lu. */
  const [vraiPdf, setVraiPdf] = useState<boolean | null>(null);
  const [apercu, setApercu] = useState<string | null>(null);
  const [montant, setMontant] = useState("");
  const [numero, setNumero] = useState("");
  const [date, setDate] = useState(aujourdhui);

  // L'adresse de l'aperçu tient le fichier en mémoire : on la rend quand il change.
  useEffect(() => () => {
    if (apercu) URL.revokeObjectURL(apercu);
  }, [apercu]);

  if (!booking) return null;

  const choisir = async (f: File | null) => {
    setFile(f);
    setVraiPdf(null);
    setApercu(null);
    if (!f || f.size > MAX_BYTES) return;
    const ok = await estUnPdf(f).catch(() => false);
    setVraiPdf(ok);
    if (ok) setApercu(URL.createObjectURL(f));
  };

  const fichierInvalide = file
    ? file.size > MAX_BYTES
      ? "10 Mo au plus."
      : file.type !== "application/pdf" || vraiPdf === false
        ? "Ce fichier n’est pas un vrai PDF : le client ne pourrait pas l’ouvrir."
        : null
    : null;
  const attendu = booking.amountTtcCents ?? null;
  const lu = lireMontant(montant);
  const montantJuste = lu !== null && (attendu === null || lu === attendu);
  const pret =
    !!file &&
    vraiPdf === true &&
    !fichierInvalide &&
    montantJuste &&
    numero.trim().length > 0 &&
    !!date;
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
    void choisir(null);
    setMontant("");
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
            r.replaced ? "Facture remplacée" : "Facture envoyée",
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
        className={cn(
          "max-h-[90vh] w-full overflow-y-auto rounded-lg bg-paper p-6",
          apercu ? "max-w-5xl" : "max-w-lg",
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-lg font-bold text-navy">
            {replacing ? "Remplacer la facture" : "Envoyer la facture"} ·{" "}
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
              .
            </>
          )}
          {replacing && " L’ancienne facture reste dans l’audit."}
        </p>

        <div className={cn(apercu && "grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]")}>
          <div>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
                PDF de la facture
              </span>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => void choisir(e.target.files?.[0] ?? null)}
                className="input-base"
              />
              {fichierInvalide && (
                <span role="alert" className="mt-1 block text-xs text-danger">
                  {fichierInvalide}
                </span>
              )}
            </label>

            <label className="mt-4 block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
                Total TTC écrit sur le PDF
              </span>
              <input
                value={montant}
                onChange={(e) => setMontant(e.target.value.slice(0, 14))}
                inputMode="decimal"
                placeholder="135,00"
                aria-invalid={(montant.trim() !== "" && !montantJuste) || undefined}
                className="input-base tabular-nums"
              />
              {montant.trim() !== "" && !montantJuste && (
                <span role="alert" className="mt-1 block text-xs text-danger">
                  {lu === null || attendu === null
                    ? "Un montant en euros, par exemple 135,00."
                    : `Montant lu : ${centimes(lu)}. Attendu : ${centimes(attendu)}. Ce n’est peut-être pas la bonne facture.`}
                </span>
              )}
              {montantJuste && attendu !== null && (
                <span className="mt-1 flex items-center gap-1 text-xs text-success">
                  <Check className="h-3.5 w-3.5" aria-hidden /> C’est bien le montant de la réservation.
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

            <p className="mt-4 text-xs leading-relaxed text-ink-soft">
              Le client reçoit un e-mail dès l’envoi. Relisez le PDF avant.
            </p>
            <div className="mt-2 flex gap-2">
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
                    <Send className="h-4 w-4" aria-hidden />
                    {replacing ? "Remplacer et prévenir le client" : "Envoyer au client"}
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

          {apercu && (
            <div className="mt-4 flex min-h-[420px] flex-col">
              <p className="mb-1.5 flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-wide text-ink-soft">
                Aperçu
                <a
                  href={apercu}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-1 normal-case tracking-normal text-navy underline underline-offset-2"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden /> Ouvrir en grand
                </a>
              </p>
              <iframe
                src={apercu}
                title="Aperçu de la facture"
                className="w-full flex-1 rounded-md border border-cream-deep bg-white"
              />
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
