"use client";

import { useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { CarteEnAttente, Lignes, PAR_PAGE, Pages, Vide } from "@/components/admin/clients/Carte";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import InfoPopover from "@/components/ui/InfoPopover";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import {
  useAcceptHeldApplication,
  useBlockedAccounts,
  useDiscardHeldApplication,
  useHeldApplications,
  useUnblockAccount,
  type HeldApplication,
} from "@/lib/api/protection";
import { heure, jourCourt } from "./dates";

/** Une page demandée peut ne plus exister après une action : on retombe sur la dernière. */
function usePageServeur() {
  const [demandee, setPage] = useState(1);
  return {
    demandee,
    setPage,
    borner: (total?: number) => {
      const derniere = Math.max(1, Math.ceil((total ?? 0) / PAR_PAGE));
      if (total !== undefined && demandee > derniere) setPage(derniere);
    },
  };
}

function Liste({
  titre,
  total,
  aide,
  children,
}: {
  titre: string;
  total?: number;
  aide: { label: string; texte: string };
  children: ReactNode;
}) {
  return (
    <section className="card p-5">
      <h2 className="flex items-center gap-2 font-display text-base font-bold text-navy">
        {titre}
        {!!total && (
          <span className="font-sans text-xs font-semibold tabular-nums text-ink-soft">
            {total}
          </span>
        )}
        <InfoPopover label={aide.label}>{aide.texte}</InfoPopover>
      </h2>
      {children}
    </section>
  );
}

function Rangee({
  nom,
  detail,
  children,
}: {
  nom: string;
  detail: string;
  children: ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
      <span className="min-w-0 flex-1 basis-52">
        <span className="block text-[13px] font-semibold text-navy">{nom}</span>
        <span className="block text-xs text-ink-soft">{detail}</span>
      </span>
      <span className="flex gap-2">{children}</span>
    </li>
  );
}

export function CandidaturesEnAttente() {
  const toast = useToast();
  const { demandee, setPage, borner } = usePageServeur();
  const liste = useHeldApplications(demandee, PAR_PAGE);
  const accepter = useAcceptHeldApplication();
  const supprimer = useDiscardHeldApplication();
  const [aSupprimer, setASupprimer] = useState<HeldApplication | null>(null);
  const total = liste.data?.meta.total;
  borner(total);

  if (liste.isPending) return <CarteEnAttente titre="Candidatures en attente" />;
  const occupe = accepter.isPending || supprimer.isPending;

  return (
    <Liste
      titre="Candidatures en attente"
      total={total}
      aide={{
        label: "Pourquoi une candidature attend-elle ?",
        texte:
          "Reçue pendant le mode attaque : la personne n’a ni compte ni e-mail tant que vous ne l’acceptez pas.",
      }}
    >
      {liste.isError && !liste.data ? (
        <Vide>{adminErrorMessage(liste.error)}</Vide>
      ) : !total ? (
        <Vide>Aucune candidature en attente.</Vide>
      ) : (
        <>
          <Lignes>
            {liste.data?.data.map((c) => (
              <Rangee
                key={c.id}
                nom={`${c.firstName} ${c.lastName}`}
                detail={[
                  c.email,
                  c.city,
                  `${jourCourt(c.receivedAt)} à ${heure(c.receivedAt)}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              >
                <button
                  type="button"
                  onClick={() => setASupprimer(c)}
                  disabled={occupe}
                  className="btn btn-sm min-h-10 text-danger hover:bg-danger-soft"
                >
                  Supprimer
                </button>
                <button
                  type="button"
                  onClick={() =>
                    accepter.mutate(c.id, {
                      onSuccess: (r) =>
                        r?.invitation?.delivered === false
                          ? toast.error(
                              "Candidature acceptée, e-mail non parti",
                              "Renvoyez le lien de connexion depuis sa candidature.",
                            )
                          : toast.success(
                              `Candidature de ${c.firstName} acceptée`,
                              "Son lien de connexion est parti par e-mail.",
                            ),
                      onError: (e) =>
                        toast.error("Candidature non acceptée", adminErrorMessage(e)),
                    })
                  }
                  disabled={occupe}
                  className="btn btn-sm btn-outline min-h-10"
                >
                  {accepter.isPending && accepter.variables === c.id && (
                    <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
                  )}
                  Accepter
                </button>
              </Rangee>
            ))}
          </Lignes>
          <Pages page={demandee} total={total} nom="candidatures en attente" onPage={setPage} />
        </>
      )}
      <ConfirmDialog
        open={aSupprimer !== null}
        onClose={() => setASupprimer(null)}
        onConfirm={() =>
          aSupprimer &&
          supprimer.mutate(aSupprimer.id, {
            onSuccess: () => toast.success("Candidature supprimée"),
            onError: (e) => toast.error("Candidature non supprimée", adminErrorMessage(e)),
            onSettled: () => setASupprimer(null),
          })
        }
        pending={supprimer.isPending}
        tone="danger"
        title={`Supprimer la candidature de ${aSupprimer?.firstName} ${aSupprimer?.lastName} ?`}
        points={["Elle est effacée pour de bon.", "La personne n’est pas prévenue."]}
        confirmLabel="Supprimer"
      />
    </Liste>
  );
}

const ROLE: Record<string, string> = { client: "Client", chef: "Batch cooker" };

export function ComptesBloques() {
  const toast = useToast();
  const { demandee, setPage, borner } = usePageServeur();
  const liste = useBlockedAccounts(demandee, PAR_PAGE);
  const debloquer = useUnblockAccount();
  const total = liste.data?.meta.total;
  borner(total);

  if (liste.isPending) return <CarteEnAttente titre="Comptes bloqués" />;

  return (
    <Liste
      titre="Comptes bloqués"
      total={total}
      aide={{
        label: "Que veut dire « bloqué » ?",
        texte:
          "La personne ne peut plus rien faire sur le site. Un compte se bloque depuis sa fiche.",
      }}
    >
      {liste.isError && !liste.data ? (
        <Vide>{adminErrorMessage(liste.error)}</Vide>
      ) : !total ? (
        <Vide>Aucun compte bloqué.</Vide>
      ) : (
        <>
          <Lignes>
            {liste.data?.data.map((c) => {
              const nom = c.fullName?.trim() || c.email;
              return (
                <Rangee
                  key={c.id}
                  nom={nom}
                  detail={[
                    ROLE[c.role] ?? "Compte",
                    `bloqué ${jourCourt(c.blockedAt)}`,
                    c.blockedReason,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                >
                  <button
                    type="button"
                    onClick={() =>
                      debloquer.mutate(c.id, {
                        onSuccess: () =>
                          toast.success(
                            `Compte de ${nom} débloqué`,
                            c.chefProfileId
                              ? "Sa vitrine reste hors ligne : remettez-la en ligne depuis sa fiche."
                              : undefined,
                          ),
                        onError: (e) =>
                          toast.error("Le compte reste bloqué", adminErrorMessage(e)),
                      })
                    }
                    disabled={debloquer.isPending}
                    className="btn btn-sm btn-outline min-h-10"
                  >
                    {debloquer.isPending && debloquer.variables === c.id && (
                      <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
                    )}
                    Débloquer
                  </button>
                </Rangee>
              );
            })}
          </Lignes>
          <Pages page={demandee} total={total} nom="comptes bloqués" onPage={setPage} />
        </>
      )}
    </Liste>
  );
}
