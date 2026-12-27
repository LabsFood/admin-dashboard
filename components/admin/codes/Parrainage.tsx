"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/uistacks/button";
import {
  useReferralRates,
  useReferrals,
  type Referral,
  type ReferralReduction,
  type ReferralTarget,
} from "@/lib/api/codes";
import { adminErrorMessage } from "@/lib/api/errors";
import { aujourdhui, euros, jourLong, jourMois, pourcent, PROFITEURS, TAUX } from "./outils";
import { Bloc, Deux, Liste, Statut } from "./pieces";
import TauxParrainage from "./TauxParrainage";

export default function Parrainage() {
  const [page, setPage] = useState(1);
  const parrainages = useReferrals(page);
  const taux = useReferralRates();
  /** Le taux ouvert, et si on arrive pour programmer une période. */
  const [ouvert, setOuvert] = useState<{ qui: ReferralTarget; periode: boolean } | null>(null);

  const colonnes = useMemo<ColumnDef<Referral>[]>(
    () => [
      { header: "Parrain", cell: ({ row: { original: r } }) => <Personne {...r.sponsor} /> },
      { header: "Filleul", cell: ({ row: { original: r } }) => <Personne {...r.referee} /> },
      {
        header: "Première session",
        cell: ({ row: { original: r } }) => (r.sessionAt ? jourLong(r.sessionAt) : "Pas encore réservée"),
      },
      {
        header: "Réduction du filleul",
        cell: ({ row: { original: r } }) => (
          <Reduction r={r.refereeReduction} chef={r.referee.role === "chef"} />
        ),
      },
      {
        header: "Réduction du parrain",
        cell: ({ row: { original: r } }) => (
          <Reduction r={r.sponsorReduction} chef={r.sponsor.role === "chef"} />
        ),
      },
      {
        header: "Statut",
        cell: ({ row: { original: r } }) =>
          r.status === "settled" ? (
            <Statut label="Réglée" tone="success" />
          ) : (
            <Statut label="À venir" tone="info" />
          ),
      },
    ],
    [],
  );

  const t = taux.data;
  const auj = aujourdhui();

  return (
    <div className="space-y-5">
      <Bloc
        titre="Taux du parrainage"
        aide="Le taux est figé quand la réservation est faite."
        action={
          t && (
            <Button
              size="sm"
              leadingIcon={<Plus />}
              onClick={() => setOuvert({ qui: "clientReferee", periode: true })}
            >
              Programmer une période
            </Button>
          )
        }
      >
        {!t ? (
          <div className="px-5 pb-5">
            {taux.isLoadingError ? (
              <div role="alert" className="space-y-3">
                <p className="text-[13px] text-danger">{adminErrorMessage(taux.error)}</p>
                <Button variant="outline" size="sm" onClick={() => taux.refetch()}>
                  Réessayer
                </Button>
              </div>
            ) : (
              <Skeleton className="h-52 w-full" />
            )}
          </div>
        ) : (
          <div className="overflow-x-auto bg-paper">
            <table className="table">
              <thead>
                <tr>
                  <th>Qui en profite</th>
                  <th>Sur quoi</th>
                  <th>Taux habituel</th>
                  <th>Période</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {TAUX.map((qui) => {
                  const enCours = t.current[qui];
                  const suivante = t.periods
                    .filter((p) => p.target === qui && p.from > auj)
                    .sort((a, b) => a.from.localeCompare(b.from))[0];
                  return (
                    <tr key={qui}>
                      <td className="font-semibold text-navy">{PROFITEURS[qui].qui}</td>
                      <td>{PROFITEURS[qui].surQuoi}</td>
                      <td className="tabular-nums">{pourcent(t.usual[qui])}</td>
                      <td>
                        {enCours ? (
                          <Deux haut={pourcent(enCours.bps)} bas={`jusqu’au ${jourMois(enCours.to)}`} />
                        ) : suivante ? (
                          <Deux haut={pourcent(suivante.bps)} bas={`à partir du ${jourMois(suivante.from)}`} />
                        ) : (
                          "Aucune"
                        )}
                      </td>
                      <td>
                        <span className="flex justify-end">
                          <Button
                            variant="outline"
                            size="sm"
                            leadingIcon={<Pencil />}
                            aria-label={`Modifier le taux : ${PROFITEURS[qui].qui}`}
                            onClick={() => setOuvert({ qui, periode: false })}
                          >
                            Modifier
                          </Button>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Bloc>

      <Bloc titre="Derniers parrainages">
        <Liste
          requete={parrainages}
          colonnes={colonnes}
          page={page}
          onPage={setPage}
          nom="parrainages"
          vide="Aucun parrainage pour l’instant."
        />
      </Bloc>

      {t && ouvert && (
        <TauxParrainage
          taux={t}
          depart={ouvert.qui}
          nouvellePeriode={ouvert.periode}
          onClose={() => setOuvert(null)}
        />
      )}
    </div>
  );
}

function Personne({ name, role }: { name: string; role: string }) {
  return <Deux haut={name} bas={role === "chef" ? "Batch cooker" : "Client"} />;
}

/** Le taux promis, puis ce qu'il a donné une fois la réservation faite. */
function Reduction({ r, chef }: { r: ReferralReduction; chef: boolean }) {
  if (r.amountHtCents === null)
    return <Deux haut={pourcent(r.bps)} bas={chef ? "de sa commission" : "du total TTC"} />;
  return r.amountTtcCents === null ? (
    <Deux haut={`${euros(r.amountHtCents)} HT`} bas="sur sa commission" />
  ) : (
    <Deux haut={`${euros(r.amountTtcCents)} TTC`} bas={`${euros(r.amountHtCents)} HT`} />
  );
}
