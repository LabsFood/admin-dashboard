"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import Badge from "@/components/ui/Badge";
import FilterSelect from "@/components/ui/FilterSelect";
import SearchField from "@/components/ui/SearchField";
import { useUrssafDemandes, type EtatDemande } from "@/lib/api/urssaf";
import DemandeModal from "./DemandeModal";
import Pager from "./Pager";
import Tableau, { Deux } from "./Tableau";
import { centimes, ETAT_DEMANDE, montantDetail, quand } from "./outils";

type Filtre = EtatDemande | "all";

/** Les demandes de paiement d'avance immédiate, telles que l'URSSAF les voit. */
export default function VueDemandes({ voirJournal }: { voirJournal: (q: string) => void }) {
  const [etat, setEtat] = useState<Filtre>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [ouverte, setOuverte] = useState<string | null>(null);
  const demandes = useUrssafDemandes({
    state: etat === "all" ? undefined : etat,
    q: q.trim() || undefined,
    page,
  });
  const n = demandes.data?.counts;
  const items = demandes.data?.items ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterSelect<Filtre>
          label="Filtrer les demandes par état"
          className="w-64"
          value={etat}
          onChange={(v) => {
            setEtat(v);
            setPage(1);
          }}
          options={[
            { id: "all", label: "Toutes les demandes", count: n?.all },
            ...(Object.keys(ETAT_DEMANDE) as EtatDemande[]).map((id) => ({
              id,
              label: ETAT_DEMANDE[id].label,
              count: n?.[id],
            })),
          ]}
        />
        <SearchField
          className="w-72"
          label="Chercher une demande"
          placeholder="Référence ou client"
          value={q}
          onChange={(v) => {
            setQ(v);
            setPage(1);
          }}
        />
      </div>

      <Tableau
        colonnes={["Prestation", "Montant", "Statut URSSAF", "Envois", "Dernier appel", ""]}
        query={demandes}
        vide={items.length === 0}
      >
        {items.map((d) => {
          const etatVu = ETAT_DEMANDE[d.state];
          const bas =
            d.state === "deferred"
              ? "URSSAF injoignable · nouvel essai à la prochaine relecture"
              : d.urssafStatus
                ? (
                    <>
                      <span className="font-mono">{d.urssafStatus.code}</span>
                      {d.urssafStatus.label ? ` · ${d.urssafStatus.label}` : ""}
                    </>
                  )
                : d.state === "refused"
                  ? d.failureReason
                  : d.state === "awaiting_invoice"
                    ? "pas encore envoyée"
                    : null;
          return (
            <tr key={d.paymentId}>
              <td>
                <Deux
                  haut={<span className="font-mono text-[12px] text-navy">{d.booking.reference ?? "—"}</span>}
                  bas={`${d.booking.clientName ?? "Client"} → ${d.booking.chefName}`}
                />
              </td>
              <td className="text-sm tabular-nums">
                <Deux haut={`${centimes(d.amount.ttcCents)} TTC`} bas={montantDetail(d.amount)} />
              </td>
              <td>
                <Deux
                  haut={<Badge tone={etatVu.tone}>{etatVu.label}</Badge>}
                  bas={bas}
                  basClass={d.state === "deferred" || d.state === "refused" ? "text-danger" : "text-ink-soft"}
                />
              </td>
              <td className="text-sm tabular-nums text-ink-mid">{d.sendAttempts}</td>
              <td className={`text-sm ${d.lastCall?.outcome === "failed" ? "text-danger" : ""}`}>
                {d.lastCall ? `${quand(d.lastCall.at)} · ${d.lastCall.operation}` : "—"}
              </td>
              <td className="text-right">
                <button
                  type="button"
                  aria-label={`Ouvrir la demande ${d.booking.reference ?? ""}`}
                  className="text-ink-soft hover:text-terra-ink"
                  onClick={() => setOuverte(d.paymentId)}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </td>
            </tr>
          );
        })}
      </Tableau>
      {demandes.data && (
        <Pager page={page} pageSize={demandes.data.pageSize} total={demandes.data.total} onPage={setPage} />
      )}

      <DemandeModal
        paymentId={ouverte}
        onClose={() => setOuverte(null)}
        voirJournal={(ref) => {
          setOuverte(null);
          voirJournal(ref);
        }}
      />
    </div>
  );
}
