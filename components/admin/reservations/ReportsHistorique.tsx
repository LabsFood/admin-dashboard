"use client";

import { useState } from "react";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import InfoPopover from "@/components/ui/InfoPopover";
import { reasonLabel, type Booking, type Reschedule } from "@/lib/api/bookings";

/* ─────────────────────────────────────────────────────────────────────────────
   L'historique des reports d'une réservation (maquette 7) : qui a demandé, de
   quand à quand, pourquoi, et l'issue. Cette carte est le détail : 5 lignes par
   page. Les reports de l'équipe n'ont pas de limite et ne comptent pas dans
   ceux des parties.
   ───────────────────────────────────────────────────────────────────────────── */

const PAR_PAGE = 5;

const PAR: Record<Reschedule["proposedBy"], string> = {
  client: "Client",
  chef: "Batch cooker",
  admin: "Équipe",
};

const jourCourt = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" });
const quand = (iso: string) =>
  new Date(iso).toLocaleString("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Europe/Paris",
  });

function issue(r: Reschedule): { label: string; tone: BadgeTone } {
  const tardif = r.kind === "late";
  switch (r.status) {
    case "pending":
      return { label: tardif ? "Tardif, en attente" : "En attente", tone: tardif ? "danger" : "warning" };
    case "accepted":
      return { label: r.proposedBy === "admin" ? "Appliqué" : "Accepté", tone: "success" };
    case "declined":
      return { label: "Refusé", tone: "neutral" };
    case "withdrawn":
      return { label: "Retiré", tone: "neutral" };
    default:
      return { label: "Sans réponse", tone: "neutral" };
  }
}

export default function ReportsHistorique({ booking: b }: { booking: Booking }) {
  const [page, setPage] = useState(0);
  const lignes = b.rescheduleHistory ?? [];
  if (lignes.length === 0) return null;
  const pages = Math.ceil(lignes.length / PAR_PAGE);
  const vues = lignes.slice(page * PAR_PAGE, page * PAR_PAGE + PAR_PAGE);
  const permis = b.rescheduleAllowance;

  return (
    <section className="card p-6">
      <h3 className="flex items-center gap-1 font-display text-base font-bold text-navy">
        Reports
        <InfoPopover label="Combien de reports sont permis ?">
          Un report ordinaire par partie (plus de 48 h avant), un seul report tardif par
          prestation (jusqu’à 2 h avant). Les reports de l’équipe n’ont pas de limite et ne
          comptent pas dans ceux des parties.
          {permis &&
            ` Aujourd’hui : le client ${permis.client ? "peut encore en proposer un" : "a utilisé le sien"}, le batch cooker ${permis.chef ? "aussi" : "a utilisé le sien"} ; report tardif ${permis.late ? "encore possible" : "déjà utilisé"}.`}
        </InfoPopover>
      </h3>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-[12.5px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-ink-soft">
              <th className="py-1.5 pr-3 font-semibold">Demandé</th>
              <th className="py-1.5 pr-3 font-semibold">Par</th>
              <th className="py-1.5 pr-3 font-semibold">De → à</th>
              <th className="py-1.5 pr-3 font-semibold">Motif</th>
              <th className="py-1.5 font-semibold">Issue</th>
            </tr>
          </thead>
          <tbody>
            {vues.map((r) => {
              const { label, tone } = issue(r);
              return (
                <tr key={r.id} className="border-t border-cream-deep text-ink-mid">
                  <td className="py-2 pr-3 tabular-nums">{r.proposedAt ? quand(r.proposedAt) : "—"}</td>
                  <td className="py-2 pr-3">{PAR[r.proposedBy]}</td>
                  <td className="py-2 pr-3 tabular-nums">
                    {jourCourt(r.from)} → {jourCourt(r.to)}
                  </td>
                  <td className="py-2 pr-3">{reasonLabel(r) ?? "—"}</td>
                  <td className="py-2">
                    <Badge tone={tone} dot>
                      {label}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="mt-3 flex items-center justify-end gap-2 text-[12px] text-ink-soft">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="btn btn-outline btn-sm disabled:opacity-50"
          >
            Précédents
          </button>
          <span className="tabular-nums">
            {page + 1} / {pages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}
            disabled={page >= pages - 1}
            className="btn btn-outline btn-sm disabled:opacity-50"
          >
            Suivants
          </button>
        </div>
      )}
      <p className="mt-3 text-[12px] leading-relaxed text-ink-soft">
        Un report tardif refusé : la séance reste à sa date. Si le batch cooker ne peut pas
        venir, annulez pour lui (rien n’est dû au client ni par lui).
      </p>
    </section>
  );
}
