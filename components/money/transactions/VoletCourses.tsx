"use client";

import { Skeleton } from "@/components/ui/Skeleton";
import { useState } from "react";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import FilterTabs from "@/components/ui/FilterTabs";
import { GROCERY_STATUS, type GroceryStatus, useGroceryRuns } from "@/lib/api/groceries";
import { adminErrorMessage } from "@/lib/api/errors";
import { centimes } from "@/lib/api/money";
import { dateCourte, dateHeure } from "./outils";

/* ── Courses (Recettes lot 6) ──────────────────────────────────────────────── */

/**
 * Le motif « courses » : jamais facturé, jamais commissionné, payé par carte à
 * part. Une ligne par prestation ; le détail (tickets, contestations, litiges)
 * est sur la réservation.
 */
export function VoletCourses() {
  const [filtre, setFiltre] = useState<GroceryStatus | "all">("all");
  const liste = useGroceryRuns(filtre === "all" ? undefined : filtre);
  const lignes = liste.data ?? [];
  return (
    <div className="space-y-4">
      <FilterTabs<GroceryStatus | "all">
        value={filtre}
        onChange={setFiltre}
        options={[
          { id: "all", label: "Toutes" },
          { id: "hold_failed", label: "Empreinte refusée" },
          { id: "awaiting_client", label: "En attente du client" },
          { id: "receipts_submitted", label: "Tickets déposés" },
          { id: "captured", label: "Prélevées" },
          { id: "settled", label: "Soldées" },
        ]}
      />
      <p className="text-xs text-ink-mid">
        Motif « courses » : payé par carte à part, sans commission ni facture, hors crédit
        d’impôt et hors déclarations DAC7.
      </p>
      {liste.isPending ? (
        <Skeleton className="h-24 rounded-2xl" />
      ) : liste.isLoadingError ? (
        <p role="alert" className="text-[12px] text-danger">{adminErrorMessage(liste.error)}</p>
      ) : lignes.length === 0 ? (
        <p className="text-sm text-ink-soft">Aucunes courses ici.</p>
      ) : (
        <ul className="space-y-2">
          {lignes.map((r) => (
            <li key={r.id} className="card flex flex-wrap items-start justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-navy">
                  <Link href={`/reservations/${r.booking.id}`} className="hover:text-terra-ink">
                    {r.booking.reference ?? "Réservation"}
                  </Link>
                  {" · "}
                  {r.booking.clientName} · {r.booking.chefName}
                </p>
                <p className="mt-0.5 text-xs text-ink-soft">
                  Prestation le {dateCourte(r.booking.startsAt)} · Budget {centimes(r.budgetCents)}
                  {r.holdPlacedAt ? ` · empreinte le ${dateHeure(r.holdPlacedAt)}` : ""}
                  {r.holdFailureCode ? ` · refusée (${r.holdFailureCode})` : ""}
                  {r.instantPayout ? " · versement instantané" : ""}
                </p>
                {(r.openContests > 0 || r.disputesToRecover > 0) && (
                  <p className="mt-0.5 text-xs font-semibold text-danger">
                    {r.openContests > 0 && `${r.openContests} ligne(s) à trancher`}
                    {r.openContests > 0 && r.disputesToRecover > 0 && " · "}
                    {r.disputesToRecover > 0 && `${r.disputesToRecover} contestation(s) bancaire(s) à traiter`}
                  </p>
                )}
              </div>
              <div className="shrink-0 text-right">
                <Badge tone={r.status === "hold_failed" || r.status === "awaiting_client" ? "warning" : r.status === "settled" ? "success" : "neutral"}>
                  {GROCERY_STATUS[r.status]}
                </Badge>
                <p className="mt-1 text-sm font-semibold text-navy tabular-nums">
                  {r.capturedCents != null ? centimes(r.capturedCents) : r.receiptsTotalCents != null ? centimes(r.receiptsTotalCents) : "—"}
                </p>
                {r.refundedCents > 0 && (
                  <p className="text-xs text-ink-soft">dont {centimes(r.refundedCents)} remboursés</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
