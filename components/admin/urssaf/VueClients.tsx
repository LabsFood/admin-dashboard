"use client";

import { useState } from "react";
import { ChevronRight, FileText } from "lucide-react";
import Badge from "@/components/ui/Badge";
import FilterSelect from "@/components/ui/FilterSelect";
import InfoPopover from "@/components/ui/InfoPopover";
import SearchField from "@/components/ui/SearchField";
import UrssafDossierDrawer from "@/components/money/UrssafDossierDrawer";
import { useUrssafClients, type EtatClient, type UrssafClient } from "@/lib/api/urssaf";
import { dateCourte } from "@/components/money/transactions/outils";
import Pager from "./Pager";
import Tableau, { Deux } from "./Tableau";
import { ETAT_CLIENT, duree, quand, resultat } from "./outils";

type Filtre = EtatClient | "all";

/** Où en est chaque client avec l'URSSAF : inscription (010), autorisation (020). */
export default function VueClients({ voirJournal }: { voirJournal: (q: string) => void }) {
  const [etat, setEtat] = useState<Filtre>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [dossier, setDossier] = useState<UrssafClient | null>(null);
  const clients = useUrssafClients({
    state: etat === "all" ? undefined : etat,
    q: q.trim() || undefined,
    page,
  });
  const n = clients.data?.counts;
  const items = clients.data?.items ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterSelect<Filtre>
          label="Filtrer les clients par état"
          className="w-64"
          value={etat}
          onChange={(v) => {
            setEtat(v);
            setPage(1);
          }}
          options={[
            { id: "all", label: "Tous les états", count: n?.all },
            ...(Object.keys(ETAT_CLIENT) as EtatClient[]).map((id) => ({
              id,
              label: ETAT_CLIENT[id].label,
              count: n?.[id],
            })),
          ]}
        />
        <SearchField
          className="w-64"
          label="Chercher un client"
          placeholder="Nom du client"
          value={q}
          onChange={(v) => {
            setQ(v);
            setPage(1);
          }}
        />
      </div>

      <Tableau
        colonnes={["Client", "Inscription (010)", "Autorisation de transmettre (020)", "Rattachements", "Dernier appel", ""]}
        query={clients}
        vide={items.length === 0}
      >
        {items.map((c) => (
          <Ligne key={c.userId} c={c} voirJournal={voirJournal} voirDossier={setDossier} />
        ))}
      </Tableau>
      {clients.data && (
        <Pager page={page} pageSize={clients.data.pageSize} total={clients.data.total} onPage={setPage} />
      )}

      <UrssafDossierDrawer
        linkId={null}
        clientId={dossier?.userId ?? null}
        clientName={dossier?.name ?? undefined}
        onClose={() => setDossier(null)}
      />
    </div>
  );
}

function Ligne({
  c,
  voirJournal,
  voirDossier,
}: {
  c: UrssafClient;
  voirJournal: (q: string) => void;
  voirDossier: (c: UrssafClient) => void;
}) {
  const r = c.registration;
  const echec = c.state === "registration_failed";
  const nom = c.name ?? "Client sans nom";
  const liens = [
    c.links.active && `${c.links.active} actif${c.links.active > 1 ? "s" : ""}`,
    c.links.pending && `${c.links.pending} en attente`,
    c.links.refused && `${c.links.refused} refusé${c.links.refused > 1 ? "s" : ""}`,
  ].filter(Boolean);
  return (
    <tr>
      <td className="font-semibold text-navy">{nom}</td>
      <td>
        {r.registered ? (
          <Deux haut={<Badge tone="success">Inscrit</Badge>} bas={`le ${dateCourte(r.registeredAt)}`} />
        ) : echec ? (
          <Deux
            haut={<Badge tone="danger">Échec d&apos;inscription</Badge>}
            bas={`${r.failedAttempts} essai${r.failedAttempts > 1 ? "s" : ""} · ${r.lastError?.code ?? ""}`}
            basClass="text-danger"
          />
        ) : (
          <Deux haut={<Badge>À inscrire</Badge>} bas={`dossier rempli le ${dateCourte(c.dossierFilledAt)}`} />
        )}
      </td>
      <td>
        {c.transmission ? (
          <Deux
            haut={
              <span className="inline-flex items-center gap-1">
                <Badge tone={ETAT_CLIENT[c.state].tone}>{ETAT_CLIENT[c.state].label}</Badge>
                {c.state === "pending" && (
                  <InfoPopover label="Pourquoi l'acceptation est attendue ?">
                    L&apos;URSSAF a envoyé un mail au client : tant qu&apos;il ne l&apos;a pas
                    validé, aucune demande ne peut partir pour lui. La plateforme relit sa
                    réponse toutes les 30 minutes.
                  </InfoPopover>
                )}
              </span>
            }
            bas={
              <>
                <span className="font-mono">{c.transmission.code}</span> · relu {quand(c.transmission.checkedAt)}
              </>
            }
          />
        ) : (
          <Deux haut={<span className="text-ink-soft">—</span>} bas={r.registered ? "pas encore relue" : "pas encore inscrit"} />
        )}
      </td>
      <td className="text-sm text-ink-mid">{liens.length ? liens.join(" · ") : "—"}</td>
      <td className="text-sm">
        {c.lastCall ? (
          <Deux
            haut={
              <span className={c.lastCall.outcome === "failed" ? "text-danger" : ""}>
                {quand(c.lastCall.at)} · {c.lastCall.operation}
              </span>
            }
            bas={
              c.lastCall.outcome === "failed" && c.lastCall.errorMessage
                ? `${resultat(c.lastCall)} · « ${c.lastCall.errorMessage} »`
                : `${resultat(c.lastCall)} · ${duree(c.lastCall.durationMs)}`
            }
            basClass={c.lastCall.outcome === "failed" ? "text-danger" : "text-ink-soft"}
          />
        ) : (
          <span className="text-ink-soft">aucun appel</span>
        )}
      </td>
      <td className="text-right">
        <span className="inline-flex items-center gap-3">
          {/* Le dossier, IBAN compris, même sans rattachement : lecture tracée. */}
          <button type="button" onClick={() => voirDossier(c)} className="btn btn-sm btn-outline">
            <FileText className="h-3 w-3" /> Dossier
          </button>
          {c.name && (
            <button
              type="button"
              aria-label={`Voir les appels de ${nom}`}
              className="text-ink-soft hover:text-terra-ink"
              onClick={() => voirJournal(nom)}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </span>
      </td>
    </tr>
  );
}
