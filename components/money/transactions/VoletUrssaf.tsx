"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, Banknote, CheckCircle2, FileText } from "lucide-react";
import Badge from "@/components/ui/Badge";
import ReasonDialog from "@/components/ui/ReasonDialog";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import UrssafDossierDrawer from "@/components/money/UrssafDossierDrawer";
import {
  LINK_STATUS,
  centimes,
  nonSimule,
  useDecideUrssafLink,
  URSSAF_PAYMENT_STATUS,
  demandeManuelle,
  useMarkUrssafTransmitted,
  useSetUrssafOutcome,
  useUrssafLinks,
  useUrssafPayments,
  useUrssafReprise,
  type UrssafLink,
  type UrssafPayment,
} from "@/lib/api/money";
import { Corps, Entete } from "./Cadre";
import { dateCourte } from "./outils";

/* ── Avance immédiate ──────────────────────────────────────────────────────── */

export function VoletUrssaf() {
  const toast = useToast();
  const rattachements = useUrssafLinks("pending");
  const paiements = useUrssafPayments();
  const decider = useDecideUrssafLink();
  const repondre = useSetUrssafOutcome();
  const saisir = useMarkUrssafTransmitted();

  const [dossier, setDossier] = useState<UrssafLink | null>(null);
  const [aRefuserLien, setARefuserLien] = useState<UrssafLink | null>(null);
  const [aSaisir, setASaisir] = useState<UrssafPayment | null>(null);
  const [aRefuser, setARefuser] = useState<UrssafPayment | null>(null);
  const [aReprendre, setAReprendre] = useState<UrssafPayment | null>(null);
  const reprise = useUrssafReprise();

  const ouvert = !nonSimule(decider.error) && !nonSimule(repondre.error);

  return (
    <div className="space-y-5">
      <Entete
        Icon={Banknote}
        titre="Avance immédiate"
        texte="L'accès à l'API de l'URSSAF n'est pas encore ouvert. En mode manuel, Lab's Food saisit chaque rattachement et chaque demande, puis note ici la référence et la réponse. En mode simulé (jamais en production), la console répond à la place de l'URSSAF."
      />

      {!ouvert && (
        <div className="card flex items-start gap-3 border-warning/30 bg-warning/5 p-4">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6212]" />
          <p className="text-sm leading-relaxed text-[#8A6212]">
            La passerelle URSSAF n&apos;est ni en mode manuel ni simulé sur ce
            serveur : l&apos;API refuse de noter une réponse. Les listes restent
            consultables, les décisions non.
          </p>
        </div>
      )}

      <section>
        <h3 className="mb-3 font-display text-base font-bold text-navy">
          Rattachements en attente
        </h3>
        <Corps
          query={rattachements}
          vide={{
            Icon: Banknote,
            title: "Aucun rattachement en attente",
            text: "Les demandes des clients pour l'avance immédiate apparaîtront ici.",
          }}
        >
          <ul className="space-y-3">
            {(rattachements.data ?? []).map((l) => (
              <li
                key={l.id}
                className="card flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-navy">{l.client.name}</p>
                  <p className="text-sm text-ink-mid">
                    avec {l.chefName} · demandé le {dateCourte(l.requestedAt)}
                  </p>
                  <p className="text-xs text-ink-soft">{l.client.email}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge tone={l.status === "pending" ? "warning" : "success"}>
                    {LINK_STATUS[l.status]}
                  </Badge>
                  <button
                    onClick={() => setDossier(l)}
                    className="btn btn-sm btn-outline"
                  >
                    <FileText className="h-3 w-3" /> Dossier
                  </button>
                  <button
                    disabled={decider.isPending || !ouvert}
                    onClick={() => setARefuserLien(l)}
                    className="btn btn-sm btn-outline disabled:opacity-40"
                  >
                    Refuser
                  </button>
                  <button
                    disabled={decider.isPending || !ouvert}
                    onClick={() =>
                      decider.mutate(
                        { id: l.id, status: "active" },
                        {
                          onSuccess: () =>
                            toast.success(
                              "Rattachement actif",
                              "Le client peut régler avec l'avance immédiate.",
                            ),
                          onError: (e) =>
                            toast.error("Rattachement impossible", adminErrorMessage(e)),
                        },
                      )
                    }
                    className="btn btn-sm btn-navy disabled:opacity-40"
                  >
                    <CheckCircle2 className="h-3 w-3" /> Rattacher
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </Corps>
      </section>

      <section>
        <h3 className="mb-3 font-display text-base font-bold text-navy">
          Demandes de paiement
        </h3>
        <Corps
          query={paiements}
          vide={{
            Icon: Banknote,
            title: "Aucune demande de paiement",
            text: "Les demandes d'avance immédiate apparaîtront ici, à saisir en mode manuel.",
          }}
        >
          <ul className="space-y-3">
            {(paiements.data ?? []).map((p) => {
              const manuel = demandeManuelle(p);
              const enAttente = p.status === "pending";
              const aSaisirManuellement = manuel && enAttente && !p.transmittedAt;
              return (
                <li
                  key={p.paymentId}
                  className="card flex flex-wrap items-center justify-between gap-4 p-5"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-navy tabular-nums">
                      {centimes(p.amountCents)}
                      {p.debitedCents > 0 && p.debitedCents !== p.amountCents && (
                        <span className="ml-2 text-sm font-normal text-ink-mid">
                          dont {centimes(p.debitedCents)} prélevés au client
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-ink-mid">
                      {p.booking.clientName} →{" "}
                      <Link
                        href={`/batchcookers/${p.booking.chefProfileId}`}
                        className="hover:text-terra-ink"
                      >
                        {p.booking.chefName}
                      </Link>{" "}
                      ·{" "}
                      <Link
                        href={`/reservations/${p.booking.id}`}
                        className="font-mono text-xs hover:text-terra-ink"
                      >
                        {p.booking.reference}
                      </Link>
                    </p>
                    <p className="text-xs text-ink-soft">
                      {manuel ? (
                        <>
                          SAP Lab&apos;s Food{" "}
                          <span className="font-mono">
                            {p.sapDeclarationNumber ?? "non renseigné"}
                          </span>
                          {p.externalReference && (
                            <>
                              {" "}· Réf.{" "}
                              <span className="font-mono">{p.externalReference}</span>
                            </>
                          )}
                        </>
                      ) : (
                        <span className="font-mono">{p.urssafReference}</span>
                      )}{" "}
                      · {dateCourte(p.createdAt)}
                      {p.failureReason ? ` · ${p.failureReason}` : ""}
                    </p>
                    {p.lines && p.lines.length > 0 && (
                      <p className="mt-0.5 text-xs text-ink-soft">
                        {p.lines.map((l) => `${l.label} ${centimes(l.amountCents)}`).join(" · ")}
                      </p>
                    )}
                    {p.reprise && (
                      <p className="mt-0.5 text-xs text-danger">
                        Reprise URSSAF (statut 120) le {dateCourte(p.reprise.at)}
                        {p.reprise.reason ? ` : ${p.reprise.reason}` : ""}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge tone={p.paidAt ? "success" : enAttente ? "warning" : "danger"}>
                      {aSaisirManuellement
                        ? "À saisir manuellement"
                        : (URSSAF_PAYMENT_STATUS[p.status] ?? p.status)}
                    </Badge>
                    {p.paidAt && p.status === "succeeded" && !p.reprise && (
                      <button
                        disabled={reprise.isPending}
                        onClick={() => setAReprendre(p)}
                        className="btn btn-sm btn-outline disabled:opacity-40"
                      >
                        Reprise URSSAF
                      </button>
                    )}
                    {aSaisirManuellement && (
                      <button
                        disabled={saisir.isPending || !ouvert}
                        onClick={() => setASaisir(p)}
                        className="btn btn-sm btn-navy disabled:opacity-40"
                      >
                        Noter la saisie
                      </button>
                    )}
                    {enAttente && !aSaisirManuellement && (
                      <>
                        <button
                          disabled={repondre.isPending || !ouvert}
                          onClick={() => setARefuser(p)}
                          className="btn btn-sm btn-outline disabled:opacity-40"
                        >
                          Refuser
                        </button>
                        <button
                          disabled={repondre.isPending || !ouvert}
                          onClick={() =>
                            repondre.mutate(
                              { id: p.paymentId, outcome: "paid" },
                              {
                                onSuccess: () =>
                                  toast.success(
                                    "Paiement validé",
                                    manuel
                                      ? "La prestation est réglée. La commission attend : prélevez-la depuis la fiche du batch cooker."
                                      : "La prestation est réglée et la commission devient due.",
                                  ),
                                onError: (e) =>
                                  toast.error("Validation impossible", adminErrorMessage(e)),
                              },
                            )
                          }
                          className="btn btn-sm btn-navy disabled:opacity-40"
                        >
                          Marquer payé
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Corps>
      </section>

      <UrssafDossierDrawer
        linkId={dossier?.id ?? null}
        clientName={dossier?.client.name}
        chefName={dossier?.chefName}
        onClose={() => setDossier(null)}
      />

      <ReasonDialog
        open={aRefuserLien !== null}
        onClose={() => setARefuserLien(null)}
        title="Refuser le rattachement ?"
        lead="Notez le motif. Le client pourra refaire sa demande, et payer autrement en attendant."
        placeholder="Motif du refus : compte bancaire non vérifié, identité incohérente…"
        confirmLabel="Refuser le rattachement"
        minLength={5}
        pending={decider.isPending}
        error={decider.error ? adminErrorMessage(decider.error) : null}
        onConfirm={(reason) =>
          aRefuserLien &&
          decider.mutate(
            { id: aRefuserLien.id, status: "refused", reason },
            {
              onSuccess: () => {
                setARefuserLien(null);
                toast.info("Rattachement refusé");
              },
            },
          )
        }
      />

      <ReasonDialog
        open={aSaisir !== null}
        onClose={() => setASaisir(null)}
        title="Noter la saisie"
        lead={
          aSaisir
            ? `Saisissez la demande de ${centimes(aSaisir.amountCents)} sous la déclaration SAP de Lab’s Food (${aSaisir.sapDeclarationNumber ?? "non renseignée"}), puis recopiez ici la référence de la demande. Une demande ne se note qu'une fois.`
            : ""
        }
        placeholder="Référence de la demande"
        confirmLabel="Noter la saisie"
        minLength={3}
        maxLength={100}
        pending={saisir.isPending}
        error={saisir.error ? adminErrorMessage(saisir.error) : null}
        onConfirm={(externalReference) =>
          aSaisir &&
          saisir.mutate(
            { id: aSaisir.paymentId, externalReference },
            {
              onSuccess: () => {
                setASaisir(null);
                toast.success("Saisie notée", "La demande attend la réponse de l'URSSAF.");
              },
            },
          )
        }
      />

      <ReasonDialog
        open={aReprendre !== null}
        onClose={() => setAReprendre(null)}
        title="L’URSSAF a repris cette prestation (statut 120) ?"
        lead="Le paiement est marqué remboursé et la prestation redevient due. La commission revient au batch cooker : retirée si elle n’était pas facturée, sinon un avoir dans la suite des factures B, déduit de sa prochaine facture."
        placeholder="Motif donné par l’URSSAF : contestation du particulier…"
        confirmLabel="Enregistrer la reprise"
        minLength={5}
        pending={reprise.isPending}
        error={reprise.error ? adminErrorMessage(reprise.error) : null}
        onConfirm={(reason) =>
          aReprendre &&
          reprise.mutate(
            { id: aReprendre.paymentId, reason },
            {
              onSuccess: (r) => {
                setAReprendre(null);
                toast.info(
                  "Reprise enregistrée",
                  r.creditNote
                    ? `Avoir ${r.creditNote.invoiceNumber} de ${centimes(r.creditNote.amountTtcCents)} émis au batch cooker.`
                    : "La commission, pas encore facturée, est retirée.",
                );
              },
            },
          )
        }
      />

      <ReasonDialog
        open={aRefuser !== null}
        onClose={() => setARefuser(null)}
        title="Refuser la demande de paiement ?"
        lead="La prestation redevient due : le client pourra payer par un autre moyen. Le motif est gardé sur le paiement."
        placeholder="Motif : prélèvement rejeté, demande refusée par le client…"
        confirmLabel="Refuser la demande"
        minLength={5}
        pending={repondre.isPending}
        error={repondre.error ? adminErrorMessage(repondre.error) : null}
        onConfirm={(reason) =>
          aRefuser &&
          repondre.mutate(
            { id: aRefuser.paymentId, outcome: "refused", reason },
            {
              onSuccess: () => {
                setARefuser(null);
                toast.info("Paiement refusé");
              },
            },
          )
        }
      />
    </div>
  );
}
