"use client";

import { useState } from "react";
import { Download, FileText, FileUp, Lock } from "lucide-react";
import Badge from "@/components/ui/Badge";
import InfoPopover from "@/components/ui/InfoPopover";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import { centimes } from "@/lib/api/money";
import {
  useOpenSessionInvoice,
  useSessionInvoice,
} from "@/lib/api/session-invoices";
import { dateCourte } from "./transactions/outils";
import SessionInvoiceDialog from "./SessionInvoiceDialog";

/** La facture de la séance, sur la fiche de la réservation. Rien quand le serveur émet les factures. */
export default function SessionInvoicePanel({
  booking,
}: {
  booking: {
    id: string;
    reference: string | null;
    startsAt: string;
    amountTtc?: number | null;
  };
}) {
  const toast = useToast();
  const etat = useSessionInvoice(booking.id);
  const ouvrir = useOpenSessionInvoice();
  const [dialogue, setDialogue] = useState(false);

  if (!etat.data || etat.data.invoicingMode !== "upload") return null;
  const f = etat.data.invoice;

  return (
    <section className="card p-5">
      <h3 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-navy">
        <FileText className="h-4 w-4 text-terra" aria-hidden /> Facture de la
        séance
        <InfoPopover label="Pourquoi la téléverser ?">
          Lab’s Food n’émet plus de facture tant que la facturation ne passe pas
          par une API : chaque séance reçoit la sienne ici, quel que soit le
          moyen de paiement. Le client la retrouve dans « Mes factures » et
          reçoit un email. Pour l’avance immédiate, la demande ne part à
          l’URSSAF qu’une fois la facture téléversée. Elle se remplace tant que
          l’URSSAF ne l’a pas reçue ; l’ancienne reste dans l’audit.
        </InfoPopover>
      </h3>

      {f ? (
        <>
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-mono font-semibold text-navy">
              {f.invoiceNumber}
            </span>
            {f.locked && (
              <Badge tone="navy">
                <Lock className="h-3 w-3" aria-hidden /> Reçue par l’URSSAF
              </Badge>
            )}
          </p>
          <p className="mt-1 text-[13px] text-ink-mid tabular-nums">
            Du {dateCourte(f.invoiceDate)} · {centimes(f.amountTtcCents)} TTC ·
            déposée le {dateCourte(f.uploadedAt)}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() =>
                ouvrir.mutate(booking.id, {
                  onError: (e) =>
                    toast.error("Ouverture impossible", adminErrorMessage(e)),
                })
              }
              disabled={ouvrir.isPending}
              className="btn btn-outline btn-sm"
            >
              <Download className="h-3 w-3" /> Ouvrir le PDF
            </button>
            {!f.locked && (
              <button
                onClick={() => setDialogue(true)}
                className="btn btn-outline btn-sm"
              >
                <FileUp className="h-3 w-3" /> Remplacer
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          <Badge tone="warning">À téléverser</Badge>
          <button
            onClick={() => setDialogue(true)}
            className="btn btn-navy btn-sm mt-3 w-full"
          >
            <FileUp className="h-3 w-3" /> Téléverser la facture
          </button>
        </>
      )}

      <SessionInvoiceDialog
        booking={
          dialogue
            ? {
                id: booking.id,
                reference: booking.reference ?? booking.id.slice(0, 8),
                startsAt: booking.startsAt,
                amountTtcCents: booking.amountTtc,
              }
            : null
        }
        replacing={!!f}
        onClose={() => setDialogue(false)}
      />
    </section>
  );
}
