"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import Pager from "@/components/admin/urssaf/Pager";
import InfoPopover from "@/components/ui/InfoPopover";
import { Skeleton } from "@/components/ui/Skeleton";
import { useChefTierNames } from "@/lib/api/admin";
import {
  useChefClientOrigins,
  useSetChefClientOrigin,
  type ChefTier,
} from "@/lib/api/chefs";
import { adminErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { pourcent } from "../paliers/saisie";

const PAR_PAGE = 5;

/** Vitrine ou amené par le batch cooker : la commission de ses prochaines réservations. */
export default function OrigineClients({
  chefProfileId,
  tier,
}: {
  chefProfileId: string;
  tier: ChefTier;
}) {
  const clients = useChefClientOrigins(chefProfileId);
  const save = useSetChefClientOrigin(chefProfileId);
  const paliers = useChefTierNames();
  const [page, setPage] = useState(1);

  const regle = paliers.data?.rules?.[tier];
  const liste = clients.data ?? [];
  const vus = liste.slice((page - 1) * PAR_PAGE, page * PAR_PAGE);

  return (
    <section className="card p-6">
      <h3 className="flex items-center gap-1.5 font-display text-base font-bold text-navy">
        D&apos;où viennent ses clients
        <InfoPopover label="Que change l'origine d'un client ?">
          La commission des prochaines réservations avec ce client. « Vitrine » par défaut ;
          choisissez « Son client » si le batch cooker l&apos;a amené.
        </InfoPopover>
      </h3>
      {regle?.ownClientCommissionBps !== undefined && (
        <p className="mt-1 text-xs text-ink-mid">
          Palier {paliers.data?.labels[tier]} : {pourcent(regle.commissionBps)} sur un client
          vitrine, {pourcent(regle.ownClientCommissionBps)} sur un client amené par le batch
          cooker.
        </p>
      )}

      {clients.isPending ? (
        <Skeleton className="mt-3 h-24 rounded-[10px]" />
      ) : clients.isLoadingError ? (
        <p role="alert" className="mt-3 text-[13px] text-danger">
          {adminErrorMessage(clients.error)}
        </p>
      ) : liste.length === 0 ? (
        <p className="mt-3 text-[13px] text-ink-mid">
          Aucun client pour l&apos;instant : ils apparaissent ici dès leur première réservation
          ou demande.
        </p>
      ) : (
        <>
          <ul className="mt-3 divide-y divide-[rgba(0,35,75,0.07)]">
            {vus.map((c) => (
              <li
                key={c.clientId}
                className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:gap-4"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-navy">
                    {c.fullName ?? c.email}
                  </span>
                  {c.fullName && (
                    <span className="block truncate text-xs text-ink-soft">{c.email}</span>
                  )}
                </span>
                <span
                  role="group"
                  aria-label={`Origine de ${c.fullName ?? c.email}`}
                  className="hairline flex self-start rounded-lg border p-0.5 text-xs font-semibold"
                >
                  {[false, true].map((ownClient) => (
                    <button
                      key={String(ownClient)}
                      type="button"
                      aria-pressed={c.ownClient === ownClient}
                      disabled={save.isPending}
                      onClick={() =>
                        c.ownClient !== ownClient &&
                        save.mutate({ clientId: c.clientId, ownClient })
                      }
                      className={cn(
                        "rounded-md px-3 py-1.5",
                        c.ownClient === ownClient
                          ? "bg-navy text-white"
                          : "text-ink-mid hover:text-navy",
                      )}
                    >
                      {ownClient ? "Son client" : "Vitrine"}
                    </button>
                  ))}
                </span>
              </li>
            ))}
          </ul>
          {liste.length > PAR_PAGE && (
            <Pager page={page} pageSize={PAR_PAGE} total={liste.length} onPage={setPage} />
          )}
        </>
      )}
      {save.isError && (
        <p role="alert" className="mt-2 flex items-start gap-1.5 text-[12px] text-danger">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {adminErrorMessage(save.error)}
        </p>
      )}
    </section>
  );
}
