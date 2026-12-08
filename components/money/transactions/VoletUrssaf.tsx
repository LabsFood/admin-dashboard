"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, Banknote, CheckCircle2, FileText, FileUp } from "lucide-react";
import Badge from "@/components/ui/Badge";
import FilterSelect from "@/components/ui/FilterSelect";
import InfoPopover from "@/components/ui/InfoPopover";
import ReasonDialog from "@/components/ui/ReasonDialog";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import SessionInvoiceDialog from "@/components/money/SessionInvoiceDialog";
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
  viaApi,
  type LinkStatus,
  type UrssafLink,
  type UrssafPayment,
} from "@/lib/api/money";
import { Corps, Entete } from "./Cadre";
import { dateCourte } from "./outils";

/* ── Avance immédiate ──────────────────────────────────────────────────────── */

export function VoletUrssaf() {
  const toast = useToast();
  const [statutLiens, setStatutLiens] = useState<LinkStatus>("pending");
  const rattachements = useUrssafLinks(statutLiens);
  const paiements = useUrssafPayments();
  const decider = useDecideUrssafLink();
  const repondre = useSetUrssafOutcome();
  const saisir = useMarkUrssafTransmitted();

  const [dossier, setDossier] = useState<UrssafLink | null>(null);
  const [aRefuserLien, setARefuserLien] = useState<UrssafLink | null>(null);
  const [aSaisir, setASaisir] = useState<UrssafPayment | null>(null);
  const [aRefuser, setARefuser] = useState<UrssafPayment | null>(null);
  const [aReprendre, setAReprendre] = useState<UrssafPayment | null>(null);
  /** « Marquer payé » sur une demande sans référence : l'API en exige une. */
  const [aPayer, setAPayer] = useState<UrssafPayment | null>(null);
  const [aFacturer, setAFacturer] = useState<UrssafPayment | null>(null);
  const reprise = useUrssafReprise();

  const ouvert = !nonSimule(decider.error) && !nonSimule(repondre.error);

  return (
    <div className="space-y-5">
      <Entete
        Icon={Banknote}
        titre="Avance immédiate"
        texte="En bac à sable et en production, la plateforme envoie les rattachements et les demandes à l'URSSAF par son API et relit leur statut toutes les 30 minutes ; chaque réponse peut être corrigée ici à la main. En mode manuel, Lab's Food saisit chaque demande sur l'espace URSSAF puis note ici la référence et la réponse. En mode simulé (jamais en production), la console répond à la place de l'URSSAF."
      />

      {!ouvert && (
        <div className="card flex items-start gap-3 border-warning/30 bg-warning/5 p-4">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6212]" />
          <p className="text-sm leading-relaxed text-[#8A6212]">
            L&apos;avance immédiate est désactivée sur ce serveur : l&apos;API
            refuse de noter une réponse. Les listes restent consultables, les
            décisions non.
          </p>
        </div>
      )}

      <section>
        <h3 className="mb-3 flex items-center gap-1 font-display text-base font-bold text-navy">
          Rattachements
          <InfoPopover label="Corriger une décision de l’URSSAF">
            En bac à sable et en production, l’URSSAF décide et la plateforme relit sa
            réponse. Ces boutons la corrigent à la main : rouvrir un rattachement
            fermé par un refus définitif, ou fermer celui d’un client dont le compte
            est clos. Chaque correction est tracée dans l’audit.
          </InfoPopover>
        </h3>
        <div className="mb-3 max-w-60">
          <FilterSelect<LinkStatus>
            label="Filtrer les rattachements par statut"
            value={statutLiens}
            onChange={setStatutLiens}
            options={[
              { id: "pending", label: "En attente" },
              { id: "refused", label: "Refusés" },
              { id: "active", label: "Rattachés" },
            ]}
          />
        </div>
        <Corps
          query={rattachements}
          vide={{
            Icon: Banknote,
            title: "Aucun rattachement ici",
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
                  {l.refusalReason && (
                    <p className="mt-0.5 text-xs text-danger">{l.refusalReason}</p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge
                    tone={
                      l.status === "pending"
                        ? "warning"
                        : l.status === "refused"
                          ? "danger"
                          : "success"
                    }
                  >
                    {LINK_STATUS[l.status]}
                  </Badge>
                  <button
                    onClick={() => setDossier(l)}
                    className="btn btn-sm btn-outline"
                  >
                    <FileText className="h-3 w-3" /> Dossier
                  </button>
                  {l.status !== "refused" && (
                    <button
                      disabled={decider.isPending || !ouvert}
                      onClick={() => setARefuserLien(l)}
                      className="btn btn-sm btn-outline disabled:opacity-40"
                    >
                      Refuser
                    </button>
                  )}
                  {l.status !== "active" && (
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
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Corps>
      </section>

      <section>
        <h3 className="mb-3 flex items-center gap-1 font-display text-base font-bold text-navy">
          Demandes de paiement
          <InfoPopover label="Quand répondre à la place de l’URSSAF ?">
            En bac à sable et en production, la plateforme envoie la demande dès que la
            facture de la séance est téléversée, puis relit son statut toutes les 30
            minutes. « Marquer payé » et « Refuser » corrigent la réponse à la main :
            une demande bloquée, un prélèvement du client rejeté que vous avez réglé
            avec lui, une demande restée du mode manuel. Chaque correction est tracée.
          </InfoPopover>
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
              const enAttenteFacture = enAttente && !!p.awaitingInvoice;
              // Une demande de l'API part toute seule (nouvel essai toutes les 30 min).
              const aSaisirManuellement =
                manuel && enAttente && !p.transmittedAt && !viaApi(p);
              const sansReference = !p.urssafReference && !p.externalReference;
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
                    {p.unpaid && (
                      <p className="mt-0.5 text-xs text-danger">
                        Prélèvement du client rejeté (statut {p.unpaid.code}) le{" "}
                        {dateCourte(p.unpaid.at)} : à régler avec lui.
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
                      {enAttenteFacture
                        ? "Facture à téléverser"
                        : aSaisirManuellement
                          ? "À saisir manuellement"
                          : enAttente && manuel && viaApi(p)
                            ? "Envoi à l'URSSAF en cours"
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
                    {enAttenteFacture && (
                      <button
                        onClick={() => setAFacturer(p)}
                        className="btn btn-sm btn-navy"
                      >
                        <FileUp className="h-3 w-3" /> Téléverser la facture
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
                    {enAttente && !aSaisirManuellement && !enAttenteFacture && (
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
                            sansReference
                              ? setAPayer(p)
                              : repondre.mutate(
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
        open={aPayer !== null}
        onClose={() => setAPayer(null)}
        title="Marquer la demande payée"
        lead="Aucune référence URSSAF n'est connue pour cette demande : recopiez celle que l'espace URSSAF lui donne. La prestation sera réglée, et la correction tracée."
        placeholder="Référence de la demande"
        confirmLabel="Marquer payé"
        minLength={3}
        maxLength={100}
        pending={repondre.isPending}
        error={repondre.error ? adminErrorMessage(repondre.error) : null}
        onConfirm={(externalReference) =>
          aPayer &&
          repondre.mutate(
            { id: aPayer.paymentId, outcome: "paid", externalReference },
            {
              onSuccess: () => {
                setAPayer(null);
                toast.success("Paiement validé", "La prestation est réglée.");
              },
            },
          )
        }
      />

      <SessionInvoiceDialog
        booking={
          aFacturer && {
            id: aFacturer.booking.id,
            reference: aFacturer.booking.reference,
            amountTtcCents: aFacturer.amountCents,
          }
        }
        onClose={() => setAFacturer(null)}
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
