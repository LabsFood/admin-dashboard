"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Loader2, Play, Receipt, RotateCw } from "lucide-react";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import FilterTabs from "@/components/ui/FilterTabs";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import {
  COLLECTION_METHOD,
  DEBIT_STATUS,
  INVOICE_STATUS,
  PAYMENT_METHOD,
  bps,
  centimes,
  useCommissionInvoices,
  useRetryDebit,
  useRunDueCommissions,
  useCreditNoteRefunded,
  type CommissionInvoice,
  type DebitStatus,
  type InvoiceStatus,
} from "@/lib/api/money";
import { Corps, Entete } from "./Cadre";
import { dateCourte, dateHeure } from "./outils";

/* ── Commissions ───────────────────────────────────────────────────────────── */

const TON_FACTURE: Record<InvoiceStatus, BadgeTone> = {
  issued: "warning",
  settled: "success",
  written_off: "neutral",
};

const TON_DEBIT: Record<DebitStatus, BadgeTone> = {
  pending: "info",
  processing: "info",
  succeeded: "success",
  failed: "danger",
  canceled: "neutral",
  reversed: "danger",
};

export function VoletCommissions() {
  const toast = useToast();
  const [filtre, setFiltre] = useState<InvoiceStatus | "all">("issued");
  const liste = useCommissionInvoices(filtre);
  const lancer = useRunDueCommissions();
  const [aLancer, setALancer] = useState(false);
  const [periode, setPeriode] = useState({ periodStart: "", periodEnd: "" });

  const factures = useMemo(() => liste.data ?? [], [liste.data]);
  const du = useMemo(
    () =>
      factures
        .filter((f) => f.status === "issued")
        .reduce((n, f) => n + f.amountTtcCents, 0),
    [factures],
  );

  return (
    <div className="space-y-5">
      <Entete
        Icon={Receipt}
        titre="Factures de commission"
        texte="La facture précède toujours le prélèvement. Un prélèvement échoué ne l'annule pas : la créance survit, la relance réutilise le même numéro, et la série ne fait pas de trou."
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterTabs<InvoiceStatus | "all">
          value={filtre}
          onChange={setFiltre}
          options={[
            { id: "issued", label: "Dues" },
            { id: "settled", label: "Réglées" },
            { id: "written_off", label: "En perte" },
            { id: "all", label: "Toutes" },
          ]}
        />
        <button onClick={() => setALancer(true)} className="btn btn-navy btn-sm">
          <Play className="h-3.5 w-3.5" /> Facturer une période
        </button>
      </div>

      {filtre === "issued" && factures.length > 0 && (
        <p className="text-sm text-ink-mid">
          <span className="font-display text-lg font-bold text-navy tabular-nums">
            {centimes(du)}
          </span>{" "}
          dus sur {factures.length} facture{factures.length > 1 ? "s" : ""}.
        </p>
      )}

      <Corps
        query={liste}
        vide={{
          Icon: Receipt,
          title: "Aucune facture",
          text: "Lancez la facturation d'une période pour émettre les commissions dues.",
        }}
      >
        <ul className="space-y-3">
          {factures.map((f) => (
            <Facture key={f.id} facture={f} />
          ))}
        </ul>
      </Corps>

      <ConfirmDialog
        open={aLancer}
        onClose={() => setALancer(false)}
        onConfirm={() =>
          lancer.mutate(
            {
              periodStart: periode.periodStart || undefined,
              periodEnd: periode.periodEnd || undefined,
            },
            {
              onSuccess: (r) => {
                setALancer(false);
                if (r.skippedBecauseLocked) {
                  toast.info(
                    "Passage ignoré",
                    "Une autre instance facturait déjà : rien n'a été émis en double.",
                  );
                } else {
                  toast.success(
                    `${r.invoicesIssued} facture${r.invoicesIssued > 1 ? "s" : ""} émise${r.invoicesIssued > 1 ? "s" : ""}`,
                    `${r.debitsStarted} prélèvement${r.debitsStarted > 1 ? "s" : ""} envoyé${r.debitsStarted > 1 ? "s" : ""}.`,
                  );
                }
              },
              onError: (e) =>
                toast.error("Facturation impossible", adminErrorMessage(e)),
            },
          )
        }
        pending={lancer.isPending}
        title="Facturer les commissions d'une période ?"
        lead="Chaque batch cooker reçoit une facture groupée, puis le prélèvement part. Les prélèvements sont étalés sur la plage autorisée pour ne pas buter sur le plafond SEPA de 10 000 €."
        detail="Sans dates, l'API prend le mois précédent. Deux lancements simultanés ne facturent jamais deux fois : le second repart sans rien faire."
        confirmLabel="Lancer la facturation"
      >
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink-mid">
              Début de période
            </span>
            <input
              type="date"
              value={periode.periodStart}
              onChange={(e) =>
                setPeriode((p) => ({ ...p, periodStart: e.target.value }))
              }
              className="input-base w-full text-sm"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink-mid">
              Fin (exclue)
            </span>
            <input
              type="date"
              value={periode.periodEnd}
              onChange={(e) =>
                setPeriode((p) => ({ ...p, periodEnd: e.target.value }))
              }
              className="input-base w-full text-sm"
            />
          </label>
        </div>
      </ConfirmDialog>
    </div>
  );
}

function Facture({ facture: f }: { facture: CommissionInvoice }) {
  const toast = useToast();
  const rembourser = useCreditNoteRefunded();
  const relancer = useRetryDebit();
  const [ouvert, setOuvert] = useState(false);

  const dernier = f.debits[f.debits.length - 1];
  const echoue = dernier?.status === "failed";

  return (
    <li className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-sm font-semibold text-navy">
              {f.invoiceNumber}
            </p>
            {f.kind === "credit_note" ? (
              <>
                <Badge tone="success">
                  Avoir {f.appliedToInvoiceId ? "déduit" : f.refundedAt ? "remboursé" : "à déduire"}
                </Badge>
                {!f.appliedToInvoiceId && !f.refundedAt && (
                  <button
                    type="button"
                    disabled={rembourser.isPending}
                    onClick={() =>
                      rembourser.mutate(f.id, {
                        onSuccess: () => toast.info("Avoir marqué remboursé"),
                        onError: (e) => toast.error("Impossible", adminErrorMessage(e)),
                      })
                    }
                    className="btn btn-sm btn-outline"
                  >
                    Remboursé à la main
                  </button>
                )}
              </>
            ) : (
              <Badge tone={TON_FACTURE[f.status]}>{INVOICE_STATUS[f.status]}</Badge>
            )}
            {echoue && <Badge tone="danger">Prélèvement échoué</Badge>}
          </div>
          <p className="mt-1.5 text-sm text-ink-mid">
            <Link
              href={`/batchcookers/${f.chefProfileId}`}
              className="font-semibold text-navy hover:text-terra-ink"
            >
              {f.chefDisplayName ?? "Batch cooker"}
            </Link>
            {" · "}
            {f.commissionsCount} prestation{f.commissionsCount > 1 ? "s" : ""}
            {f.periodStart ? ` · ${dateCourte(f.periodStart)} → ${dateCourte(f.periodEnd)}` : ""}
          </p>
          <p className="mt-1 text-xs text-ink-soft">
            {PAYMENT_METHOD[f.paymentMethod] ?? f.paymentMethod} ·{" "}
            {COLLECTION_METHOD[f.collectionMethod] ?? f.collectionMethod} ·
            commission {bps(f.rateBps)} · émise le {dateCourte(f.issuedAt)}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p className="font-display text-lg font-bold text-navy tabular-nums">
            {centimes(f.amountTtcCents)}
          </p>
          <p className="text-xs text-ink-soft tabular-nums">
            dont {centimes(f.amountVatCents)} de TVA
          </p>
          {echoue && (
            <button
              onClick={() =>
                relancer.mutate(f.id, {
                  onSuccess: () =>
                    toast.success(
                      "Prélèvement relancé",
                      "Même facture, même numéro, tentative suivante.",
                    ),
                  onError: (e) =>
                    toast.error("Relance refusée", adminErrorMessage(e)),
                })
              }
              disabled={relancer.isPending}
              className="btn btn-sm btn-navy mt-2"
            >
              {relancer.isPending ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <RotateCw className="h-3 w-3" />
              )}
              Relancer
            </button>
          )}
        </div>
      </div>

      {f.debits.length > 0 && (
        <>
          <button
            onClick={() => setOuvert((o) => !o)}
            className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-ink-mid hover:text-navy"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${ouvert ? "rotate-180" : ""}`}
            />
            {f.debits.length} tentative{f.debits.length > 1 ? "s" : ""} de prélèvement
          </button>

          {ouvert && (
            <ul className="mt-2 space-y-1.5 border-t border-[rgba(31,42,55,0.06)] pt-3">
              {f.debits.map((d) => (
                <li
                  key={d.id}
                  className="flex flex-wrap items-center gap-2 text-xs text-ink-mid"
                >
                  <span className="font-mono text-ink-soft">#{d.attemptNumber}</span>
                  <Badge tone={TON_DEBIT[d.status]}>{DEBIT_STATUS[d.status]}</Badge>
                  <span>{centimes(d.amountTtcCents)}</span>
                  <span className="text-ink-soft">{dateHeure(d.initiatedAt)}</span>
                  {d.failureReason && (
                    <span className="text-danger">{d.failureReason}</span>
                  )}
                  {d.clawbackWindowEndsAt && d.status === "succeeded" && (
                    <span className="text-ink-soft">
                      révocable jusqu&apos;au {dateCourte(d.clawbackWindowEndsAt)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </li>
  );
}
