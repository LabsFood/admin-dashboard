"use client";

import { useState } from "react";
import { Copy } from "lucide-react";
import FilterSelect from "@/components/ui/FilterSelect";
import InfoPopover from "@/components/ui/InfoPopover";
import SearchField from "@/components/ui/SearchField";
import { useToast } from "@/components/ui/Toaster";
import { useUrssafAppels, type Periode, type UrssafAppel } from "@/lib/api/urssaf";
import Pager from "./Pager";
import Tableau, { Deux } from "./Tableau";
import { court, duree, OPERATION, origine, quandSecondes, resultat } from "./outils";

type Resultat = "all" | "ok" | "failed";
type Operation = "all" | keyof typeof OPERATION;

/** Chaque appel fait à l'URSSAF, réussi ou non, sans son contenu. */
export default function VueJournal({ recherche = "" }: { recherche?: string }) {
  const toast = useToast();
  const [issue, setIssue] = useState<Resultat>("all");
  const [operation, setOperation] = useState<Operation>("all");
  const [periode, setPeriode] = useState<Periode>("7d");
  const [q, setQ] = useState(recherche);
  const [page, setPage] = useState(1);
  const appels = useUrssafAppels({
    outcome: issue === "all" ? undefined : issue,
    operation: operation === "all" ? undefined : operation,
    since: periode,
    q: q.trim() || undefined,
    page,
  });
  const items = appels.data?.items ?? [];
  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(1);
  };

  const copier = (texte: string) =>
    navigator.clipboard
      .writeText(texte)
      .then(() => toast.success("Copié"))
      .catch(() => toast.error("Copie impossible"));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <FilterSelect<Resultat>
            label="Filtrer les appels par résultat"
            className="w-44"
            value={issue}
            onChange={reset(setIssue)}
            options={[
              { id: "all", label: "Tous les résultats" },
              { id: "failed", label: "En échec" },
              { id: "ok", label: "Réussis" },
            ]}
          />
          <FilterSelect<Operation>
            label="Filtrer les appels par opération"
            className="w-60"
            value={operation}
            onChange={reset(setOperation)}
            options={[
              { id: "all", label: "Toutes les opérations" },
              ...Object.entries(OPERATION).map(([id, label]) => ({ id, label })),
            ]}
          />
          <FilterSelect<Periode>
            label="Période"
            className="w-44"
            value={periode}
            onChange={reset(setPeriode)}
            options={[
              { id: "24h", label: "Dernières 24 h" },
              { id: "7d", label: "7 derniers jours" },
              { id: "30d", label: "30 derniers jours" },
            ]}
          />
        </div>
        <SearchField
          className="w-80"
          label="Chercher un appel"
          placeholder="Client, référence ou x-request-id"
          value={q}
          onChange={reset(setQ)}
        />
      </div>

      <Tableau
        colonnes={["Heure", "Opération", "Concerne", "Résultat", "Durée", "Essais", "x-request-id"]}
        query={appels}
        vide={items.length === 0}
      >
        {items.map((c) => (
          <Ligne key={c.id} c={c} copier={copier} />
        ))}
      </Tableau>
      {appels.data && (
        <Pager
          page={page}
          pageSize={appels.data.pageSize}
          total={appels.data.total}
          onPage={setPage}
          note="gardés 180 jours"
        />
      )}
      <p className="flex items-center gap-1 text-xs text-ink-soft">
        Ni le contenu des appels ni les données du dossier (e-mail, IBAN, NIR) ne sont gardés.
        <InfoPopover label="Que garde le journal ?">
          Pour chaque appel : l&apos;heure, l&apos;opération, le code HTTP, le code et le
          message d&apos;erreur de l&apos;URSSAF sans e-mail ni identifiant, la durée, le nombre
          d&apos;essais et l&apos;identifiant à donner au support de l&apos;URSSAF.
        </InfoPopover>
      </p>
    </div>
  );
}

function Ligne({ c, copier }: { c: UrssafAppel; copier: (t: string) => void }) {
  const echec = c.outcome === "failed";
  const refs = (c.payments ?? []).map((p) => p.reference).filter(Boolean);
  const qui = c.user?.name ?? c.payments?.find((p) => p.clientName)?.clientName ?? null;
  return (
    <tr>
      <td className="whitespace-nowrap text-sm tabular-nums">
        <Deux haut={quandSecondes(c.at)} bas={origine(c.correlationId)} />
      </td>
      <td className="whitespace-nowrap text-sm">
        <Deux haut={OPERATION[c.operation] ?? c.operation} bas={<span className="font-mono">{c.method} {c.path}</span>} />
      </td>
      <td className="text-sm">
        {qui || refs.length ? (
          <Deux
            haut={qui ?? "—"}
            bas={refs.length ? <span className="font-mono">{refs.join(", ")}</span> : undefined}
          />
        ) : (
          <span className="text-ink-soft">—</span>
        )}
      </td>
      <td className="text-sm">
        <Deux
          haut={<span className={echec ? "font-semibold text-danger" : "text-success"}>{resultat(c)}</span>}
          bas={echec && c.errorMessage ? `« ${c.errorMessage} »` : undefined}
          basClass="text-danger"
        />
      </td>
      <td className="whitespace-nowrap text-sm tabular-nums text-ink-mid">{duree(c.durationMs)}</td>
      <td className="text-sm tabular-nums text-ink-mid">{c.attempts}</td>
      <td className="whitespace-nowrap">
        <button
          type="button"
          title={c.urssafRequestId}
          aria-label={`Copier l'identifiant ${c.urssafRequestId}`}
          className="inline-flex items-center gap-1 font-mono text-[12px] text-navy hover:text-terra-ink"
          onClick={() => copier(c.urssafRequestId)}
        >
          {court(c.urssafRequestId)} <Copy className="h-3.5 w-3.5 text-ink-soft" />
        </button>
      </td>
    </tr>
  );
}
