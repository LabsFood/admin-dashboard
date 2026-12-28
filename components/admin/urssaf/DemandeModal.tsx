"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Copy, ExternalLink, X } from "lucide-react";
import InfoPopover from "@/components/ui/InfoPopover";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import { useUrssafDemande, type Evenement } from "@/lib/api/urssaf";
import { dateCourte } from "@/components/money/transactions/outils";
import { centimes, court, duree, montantDetail, quand, resultat } from "./outils";

/**
 * Une demande de paiement : son historique et les appels faits pour elle.
 * Un clic à côté, Échap ou la croix la ferment.
 */
export default function DemandeModal({
  paymentId,
  onClose,
  voirJournal,
}: {
  paymentId: string | null;
  onClose: () => void;
  voirJournal: (q: string) => void;
}) {
  const toast = useToast();
  const demande = useUrssafDemande(paymentId);

  useEffect(() => {
    if (!paymentId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [paymentId, onClose]);

  if (!paymentId) return null;
  const d = demande.data;

  const copier = (texte: string) =>
    navigator.clipboard
      .writeText(texte)
      .then(() => toast.success("Copié"))
      .catch(() => toast.error("Copie impossible"));

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-navy/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Demande de paiement"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-[1056px] overflow-y-auto rounded-2xl bg-paper p-7 shadow-[0_18px_48px_-18px_rgba(0,35,75,0.35)]"
      >
        <div className="flex items-start justify-between gap-6">
          <div className="min-w-0">
            <p className="eyebrow mb-1">Demande de paiement</p>
            <h2 className="font-display text-xl font-bold text-navy">
              {d?.booking.reference ?? <Skeleton className="h-6 w-48" />}
            </h2>
            {d && (
              <>
                <p className="mt-1 text-sm text-ink-mid">
                  {d.booking.clientName ?? "Client"} → {d.booking.chefName} · séance du{" "}
                  {dateCourte(d.booking.startsAt)}
                </p>
                <p className="mt-0.5 text-sm tabular-nums text-ink-mid">
                  {montantDetail(d.amount)} ·{" "}
                  <b className="text-navy">{centimes(d.amount.ttcCents)} TTC</b>
                </p>
              </>
            )}
          </div>
          <div className="flex shrink-0 items-start gap-8 text-sm">
            {d?.urssafReference && (
              <div>
                <p className="field-label">N° URSSAF</p>
                <button
                  type="button"
                  className="flex items-center gap-1.5 font-mono text-[12px] text-navy hover:text-terra-ink"
                  onClick={() => copier(d.urssafReference!)}
                  aria-label="Copier le numéro URSSAF"
                >
                  {court(d.urssafReference)} <Copy className="h-3.5 w-3.5 text-ink-soft" />
                </button>
              </div>
            )}
            {d?.invoiceNumber && (
              <div>
                <p className="field-label">Facture</p>
                <p className="font-mono text-[12px] text-navy">{d.invoiceNumber}</p>
              </div>
            )}
            <button type="button" onClick={onClose} aria-label="Fermer" className="text-ink-soft hover:text-navy">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {demande.isLoadingError ? (
          <p className="mt-6 text-sm text-danger">{adminErrorMessage(demande.error)}</p>
        ) : !d ? (
          <div className="mt-6 grid gap-8 md:grid-cols-2">
            <Skeleton className="h-56" />
            <Skeleton className="h-56" />
          </div>
        ) : (
          <div className="mt-6 grid gap-8 md:grid-cols-[1fr_1.15fr]">
            <section>
              <h3 className="mb-3 flex items-center gap-1 font-display text-base font-bold text-navy">
                Historique
                <InfoPopover label="D'où vient cet historique ?">
                  Les statuts lus chez l&apos;URSSAF toutes les 30 minutes (10 intégrée, 20 en
                  attente de validation du client, 30 validée, 70 payée…), les envois et
                  leurs échecs, et les corrections faites à la main dans Transactions.
                </InfoPopover>
              </h3>
              <ol>
                {d.history.map((e, i) => (
                  <Etape key={i} e={e} last={i === d.history.length - 1} />
                ))}
              </ol>
            </section>
            <section>
              <h3 className="mb-2 flex items-center justify-between font-display text-base font-bold text-navy">
                Appels à l&apos;URSSAF
                {d.booking.reference && (
                  <button
                    type="button"
                    className="font-sans text-xs font-semibold text-terra-ink hover:underline"
                    onClick={() => voirJournal(d.booking.reference!)}
                  >
                    Tout le journal →
                  </button>
                )}
              </h3>
              {d.calls.length === 0 ? (
                <p className="text-sm text-ink-soft">Aucun appel pour cette demande.</p>
              ) : (
                <ul>
                  {d.calls.slice(0, 8).map((c) => (
                    <li
                      key={c.id}
                      className="flex items-center gap-3 whitespace-nowrap border-t border-[rgba(0,35,75,0.07)] py-2.5 text-sm"
                    >
                      <span className="w-24 tabular-nums text-ink">{quand(c.at)}</span>
                      <span className="w-12 text-navy">{c.operation}</span>
                      <span className={`flex-1 truncate ${c.outcome === "failed" ? "text-danger" : "text-ink-mid"}`}>
                        {resultat(c)} · {duree(c.durationMs)}
                      </span>
                      <button
                        type="button"
                        className="font-mono text-[12px] text-ink-soft hover:text-terra-ink"
                        onClick={() => copier(c.urssafRequestId)}
                        aria-label="Copier l'identifiant à donner au support URSSAF"
                      >
                        {court(c.urssafRequestId)}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(0,35,75,0.07)] pt-4">
          <p className="text-xs text-ink-soft">
            Corriger une réponse (marquer payé, refuser) reste dans Transactions › Avance immédiate.
          </p>
          <Link href="/transactions?volet=urssaf" className="btn btn-sm btn-outline">
            Ouvrir dans Transactions <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

const ACTION: Record<string, string> = {
  created: "Demande créée",
  send_failed: "Envoi reporté",
  "urssaf.payment_transmitted": "Envoyée à l'URSSAF (050)",
  "urssaf.payment_unpaid": "Prélèvement du client rejeté",
};

function Etape({ e, last }: { e: Evenement; last: boolean }) {
  const titre =
    e.kind === "status"
      ? `${e.code}${e.label ? ` · ${e.label}` : ""}`
      : e.kind === "urssaf.payment_transmitted" && e.outcome === "failed"
        ? `Refusée par l'URSSAF${e.code ? ` (${e.code})` : ""}`
        : (ACTION[e.kind] ?? (e.label === "admin" ? "Correction à la main" : e.kind));
  const detail = [
    e.kind === "send_failed" ? (e.code === "URSSAF_UNREACHABLE" ? "URSSAF injoignable" : e.code) : null,
    e.kind === "send_failed" && e.label && e.code !== "URSSAF_UNREACHABLE" ? e.label : null,
  ].filter(Boolean);
  const point =
    e.outcome === "failed" ? "bg-danger" : e.kind === "status" ? "bg-info" : e.kind === "created" ? "bg-ink-soft" : "bg-success";
  return (
    <li className="relative pb-4 pl-6">
      {!last && <span aria-hidden className="absolute left-[5px] top-4 h-[calc(100%-4px)] w-px bg-[rgba(0,35,75,0.14)]" />}
      <span aria-hidden className={`absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full ring-2 ring-paper ${point}`} />
      <p className="text-sm font-semibold text-navy">{titre}</p>
      <p className="text-xs text-ink-soft">
        {quand(e.at)}
        {detail.length ? ` · ${detail.join(" · ")}` : ""}
      </p>
    </li>
  );
}
