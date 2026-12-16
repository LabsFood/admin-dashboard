"use client";

import { AlertTriangle, Clock, RotateCw, Send, Users } from "lucide-react";
import Badge from "@/components/ui/Badge";
import StatCard from "@/components/ui/StatCard";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import { useRelireUrssaf, useUrssafOverview } from "@/lib/api/urssaf";
import { centimes, heure, MODE } from "./outils";

/** Le mode, les relectures, et les quatre chiffres qui disent s'il faut regarder. */
export default function Apercu() {
  const toast = useToast();
  const apercu = useUrssafOverview();
  const relire = useRelireUrssaf();
  const a = apercu.data;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-sm text-ink-mid">
          {a && (
            <Badge tone={a.mode === "live" ? "success" : "info"}>{MODE[a.mode] ?? a.mode}</Badge>
          )}
          <span>
            {a?.callsApi
              ? `Relecture automatique toutes les 30 min · dernière à ${a.lastRunAt ? heure(a.lastRunAt) : "—"}, prochaine à ${a.nextRunAt ? heure(a.nextRunAt) : "—"}`
              : "Ce serveur n'appelle pas l'API de l'URSSAF : le journal reste vide."}
          </span>
        </div>
        {a?.callsApi && (
          <button
            type="button"
            className="btn btn-sm btn-outline"
            disabled={relire.isPending}
            onClick={() =>
              relire.mutate(undefined, {
                onSuccess: () =>
                  toast.success("Relecture faite", "Inscriptions et demandes sont à jour."),
                onError: (e) => toast.error("Relecture impossible", adminErrorMessage(e)),
              })
            }
          >
            <RotateCw className={`h-3 w-3 ${relire.isPending ? "animate-spin" : ""}`} />
            {relire.isPending ? "Relecture…" : "Relire maintenant"}
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          Icon={Users}
          tone="navy"
          loading={apercu.isPending}
          value={a?.clients.registered ?? 0}
          label="Clients inscrits"
          sub={a ? `${a.clients.dossiers} dossiers remplis` : undefined}
        />
        <StatCard
          Icon={Clock}
          tone="warning"
          loading={apercu.isPending}
          value={a?.clients.awaitingAcceptance ?? 0}
          label="Acceptation attendue"
          sub="Mail URSSAF non validé"
        />
        <StatCard
          Icon={Send}
          tone="info"
          loading={apercu.isPending}
          value={a?.requests.inProgress ?? 0}
          label="Demandes en cours"
          sub={a ? `${centimes(a.requests.amount.ttcCents)} TTC` : undefined}
        />
        <StatCard
          Icon={AlertTriangle}
          tone="danger"
          loading={apercu.isPending}
          value={a?.failedCallsLast24h ?? 0}
          label="Appels en échec"
          sub="Dernières 24 h"
        />
      </div>
    </div>
  );
}
