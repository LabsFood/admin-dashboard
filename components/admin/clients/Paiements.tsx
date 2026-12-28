"use client";

import { Loader2 } from "lucide-react";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import InfoPopover from "@/components/ui/InfoPopover";
import { useToast } from "@/components/ui/Toaster";
import { centimes, taux } from "@/components/admin/urssaf/outils";
import { useOpenClientInvoice, type ClientPayment } from "@/lib/api/client-overview";
import { adminErrorMessage } from "@/lib/api/errors";
import { shortDate } from "./activite";
import { Carte, Pages, usePages, Vide } from "./Carte";

const MOYEN: Record<ClientPayment["method"], string> = {
  cb: "Carte bancaire",
  cesu: "CESU",
  avance_immediate: "Avance immédiate",
  carte_cadeau: "Carte cadeau",
};

/** HT, taux de TVA et TTC de chaque paiement, avec sa facture. Les taux viennent de l'API. */
export default function Paiements({ payments }: { payments: ClientPayment[] }) {
  const { visibles, pages } = usePages(payments);
  const toast = useToast();
  const ouvrir = useOpenClientInvoice();
  const courses = visibles.some((p) => p.purpose === "courses");

  return (
    <Carte titre="Paiements et factures" total={payments.length}>
      {payments.length === 0 ? (
        <Vide>Aucun paiement pour l’instant.</Vide>
      ) : (
        // `relative` : le titre masqué de la dernière colonne reste dans le cadre qui défile.
        <div className="relative -mx-5 overflow-x-auto px-5">
          <table className="table mt-2">
            <thead>
              <tr>
                <th className="!pl-0">Date</th>
                <th>Objet</th>
                <th className="!text-right">HT</th>
                <th className="!text-right">
                  TVA
                  {courses && (
                    <InfoPopover label="Pourquoi pas de TVA sur les courses ?">
                      Les courses sont avancées pour le client : leur TVA est celle du magasin.
                    </InfoPopover>
                  )}
                </th>
                <th className="!text-right">TTC</th>
                <th>État</th>
                <th className="!pr-0">
                  <span className="sr-only">Facture</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((p) => {
                const etat = etatPaiement(p);
                const enCours = ouvrir.isPending && ouvrir.variables?.id === p.invoice?.id;
                return (
                  <tr key={p.id}>
                    <td className="whitespace-nowrap !pl-0">{shortDate(p.at)}</td>
                    <td>
                      <span className="block font-semibold text-navy">{objet(p)}</span>
                      <span className="text-xs text-ink-soft">{MOYEN[p.method]}</span>
                    </td>
                    <td className="whitespace-nowrap text-right text-ink-mid">
                      {p.amountHtCents == null ? "—" : centimes(p.amountHtCents)}
                    </td>
                    <td className="whitespace-nowrap text-right text-ink-mid">
                      {p.vatRateBps == null ? "—" : taux(p.vatRateBps)}
                    </td>
                    <td className="whitespace-nowrap text-right font-semibold text-navy">
                      {centimes(p.amountTtcCents)}
                    </td>
                    <td>
                      <Badge tone={etat.tone} dot>{etat.label}</Badge>
                      {p.status === "partially_refunded" && (
                        <span className="block whitespace-nowrap text-xs text-ink-soft">
                          {centimes(p.refundedCents)}
                        </span>
                      )}
                    </td>
                    <td className="!pr-0 text-right">
                      {p.invoice && (
                        <button
                          type="button"
                          disabled={ouvrir.isPending}
                          aria-label={`Ouvrir la facture ${p.invoice.number}`}
                          onClick={() =>
                            ouvrir.mutate(p.invoice!, {
                              onError: (e) =>
                                toast.error("Facture non ouverte", adminErrorMessage(e)),
                            })
                          }
                          className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-terra-ink underline-offset-4 hover:underline disabled:opacity-60"
                        >
                          {enCours && <Loader2 className="h-3 w-3 animate-spin" aria-hidden />}
                          Facture
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pages {...pages} nom="paiements" />
    </Carte>
  );
}

function objet(p: ClientPayment): string {
  if (p.purpose === "courses") return "Courses";
  if (p.purpose === "cancellation_fee") return "Frais d’annulation";
  return p.custom ? "Prestation sur-mesure" : "Prestation";
}

function etatPaiement(p: ClientPayment): { label: string; tone: BadgeTone } {
  switch (p.status) {
    case "succeeded":
    case "paid":
      return { label: "Payé", tone: "success" };
    case "failed":
      return { label: "Refusé", tone: "danger" };
    case "refunded":
      return { label: "Remboursé", tone: "neutral" };
    case "partially_refunded":
      return { label: "Remboursé en partie", tone: "neutral" };
    default:
      if (p.method === "avance_immediate") return { label: "Chez l’URSSAF", tone: "info" };
      if (p.cesuStatus === "declared") return { label: "CESU à confirmer", tone: "warning" };
      return { label: "En attente", tone: "warning" };
  }
}
