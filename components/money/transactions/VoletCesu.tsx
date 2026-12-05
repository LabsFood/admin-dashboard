"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, FileText, Loader2, Ticket } from "lucide-react";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import FilterTabs from "@/components/ui/FilterTabs";
import ReasonDialog from "@/components/ui/ReasonDialog";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import {
  CESU_ISSUER,
  CESU_MEDIUM,
  CESU_SETTLEMENT,
  centimes,
  useCesuPayments,
  useCesuProofUrl,
  useForceSettleCesu,
  type CesuPayment,
  type CesuSettlement,
} from "@/lib/api/money";
import { Corps, Entete } from "./Cadre";
import { dateCourte } from "./outils";

/* ── CESU ──────────────────────────────────────────────────────────────────── */

const TON_CESU: Record<CesuSettlement, BadgeTone> = {
  declared: "warning",
  confirmed: "success",
  rejected: "danger",
};

export function VoletCesu() {
  const toast = useToast();
  const [filtre, setFiltre] = useState<CesuSettlement | "all">("declared");
  const liste = useCesuPayments(filtre);
  const preuve = useCesuProofUrl();
  const solder = useForceSettleCesu();
  const [aSolder, setASolder] = useState<CesuPayment | null>(null);

  const paiements = liste.data ?? [];
  const enAttente = paiements.filter((p) => p.settlementStatus === "declared");

  const voirPreuve = (id: string) =>
    preuve.mutate(id, {
      onSuccess: ({ url }) => window.open(url, "_blank", "noopener,noreferrer"),
      onError: (e) =>
        toast.error("Justificatif indisponible", adminErrorMessage(e)),
    });

  return (
    <div className="space-y-5">
      <Entete
        Icon={Ticket}
        titre="Déclarations CESU"
        texte="Le client déclare avoir remis ses titres, le batch cooker confirme les avoir reçus. La plateforme ne voit jamais cet argent — elle ne fait qu'en tenir le compte."
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterTabs<CesuSettlement | "all">
          value={filtre}
          onChange={setFiltre}
          options={[
            { id: "declared", label: "À confirmer", count: enAttente.length },
            { id: "confirmed", label: "Confirmées" },
            { id: "rejected", label: "Refusées" },
            { id: "all", label: "Toutes" },
          ]}
        />
      </div>

      <Corps
        query={liste}
        vide={{
          Icon: Ticket,
          title: "Aucune déclaration",
          text: "Les règlements en titres CESU déclarés par les clients apparaîtront ici.",
        }}
      >
        <ul className="space-y-3">
          {paiements.map((p) => (
            <li key={p.paymentId} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-lg font-bold text-navy tabular-nums">
                      {centimes(p.amountTtc)}
                    </p>
                    <Badge tone={TON_CESU[p.settlementStatus]}>
                      {CESU_SETTLEMENT[p.settlementStatus]}
                    </Badge>
                    {p.adminOverride && <Badge tone="terra">Soldé par un admin</Badge>}
                  </div>
                  <p className="mt-1.5 text-sm text-ink-mid">
                    {p.clientName ?? "Client"} → {p.chefDisplayName ?? "Batch cooker"}
                  </p>
                  <p className="mt-1 text-xs text-ink-soft">
                    {CESU_MEDIUM[p.medium] ?? p.medium}
                    {p.issuer ? ` · ${CESU_ISSUER[p.issuer] ?? p.issuer}` : ""}
                    {" · déclaré le "}
                    {dateCourte(p.declaredAt)}
                    {p.bookingReference ? ` · ${p.bookingReference}` : ""}
                  </p>
                  {p.rejectionReason && (
                    <p className="mt-2 text-xs text-danger">
                      Motif du refus : {p.rejectionReason}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Link
                    href={`/reservations/${p.bookingId}`}
                    className="btn btn-sm btn-outline"
                  >
                    La réservation <ArrowUpRight className="h-3 w-3" />
                  </Link>
                  {p.proofUploadedAt && (
                    <button
                      onClick={() => voirPreuve(p.paymentId)}
                      disabled={preuve.isPending}
                      className="btn btn-sm btn-outline"
                    >
                      {preuve.isPending ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <FileText className="h-3 w-3" />
                      )}
                      Le justificatif
                    </button>
                  )}
                  {p.settlementStatus === "declared" && (
                    <button
                      onClick={() => setASolder(p)}
                      className="btn btn-sm btn-navy"
                    >
                      Solder
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Corps>

      <ReasonDialog
        open={aSolder !== null}
        onClose={() => setASolder(null)}
        title={`Solder ${aSolder ? centimes(aSolder.amountTtc) : ""} à la place du batch cooker ?`}
        lead={
          aSolder
            ? `${aSolder.chefDisplayName ?? "Le batch cooker"} n'a pas confirmé avoir reçu les titres de ${aSolder.clientName ?? "ce client"}. Solder écrit une ligne de crédit d'impôt à son nom sans son accord : la référence que vous indiquez est conservée avec votre identité.`
            : ""
        }
        placeholder="Référence du justificatif : ticket de support, relevé de l'émetteur…"
        confirmLabel="Solder la déclaration"
        minLength={3}
        pending={solder.isPending}
        error={solder.error ? adminErrorMessage(solder.error) : null}
        onConfirm={(proofRef) =>
          aSolder &&
          solder.mutate(
            { id: aSolder.paymentId, proofRef },
            {
              onSuccess: () => {
                setASolder(null);
                toast.success(
                  "Déclaration soldée",
                  "La prestation est réglée et la ligne porte votre nom.",
                );
              },
            },
          )
        }
      />
    </div>
  );
}
