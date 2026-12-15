"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Archive, ArrowUpRight, Calculator, Check, Loader2, UserRoundCog } from "lucide-react";
import QuoteChefAssignment from "@/components/admin/QuoteChefAssignment";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toaster";
import {
  centsToEuros,
  previewOffer,
  quoteStatusHint,
  useCommission,
  useCreateQuoteOffer,
  useUpdateQuote,
  type Quote,
} from "@/lib/api/quotes";
import { cn, shownEmail } from "@/lib/utils";
import OfferEditor, { netEnCentimes } from "./OfferEditor";
import { OfferSummary, PastOffers } from "./OfferSummary";
import QuoteFacts from "./QuoteFacts";
import { quoteError, triageOf } from "./triage";

/**
 * Une demande : à gauche ce que le client a demandé, à droite ce que l'équipe
 * a à faire, et rien d'autre. Le panneau change avec l'étape (attribuer,
 * chiffrer, attendre le client, prestation créée) : une seule action principale
 * à la fois.
 *
 * Chiffrer, c'est envoyer une offre au client : un geste vers l'extérieur, qui
 * passe par une confirmation montrant ce qu'il va lire. Classer sans suite est
 * définitif, et passe aussi par une confirmation.
 */
export default function QuoteCard({ quote: q, pointee }: { quote: Quote; pointee: boolean }) {
  const toast = useToast();
  const update = useUpdateQuote();
  const createOffer = useCreateQuoteOffer();
  const commission = useCommission();

  const [editing, setEditing] = useState(false);
  /** Saisi en euros, envoyé en centimes. */
  const [net, setNet] = useState("");
  const [conditions, setConditions] = useState("");
  const [aConfirmer, setAConfirmer] = useState(false);
  const [aClasser, setAClasser] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  /** Chez le client, le sélecteur reste replié : en changer retire l'offre en attente. */
  const [changerChef, setChangerChef] = useState(false);

  const client = q.client?.name || shownEmail(q.client?.email) || "Client inconnu";
  const chef = q.assignedChef ?? null;
  const etape = triageOf(q);
  const offre = q.activeOffer;
  const acceptee = q.offers.find((o) => o.status === "accepted") ?? null;
  const passees = q.offers.filter((o) => o.id !== offre?.id && o.id !== acceptee?.id);

  const { cents: netCents, valide } = netEnCentimes(net);
  const apercu =
    valide && commission.data ? previewOffer(netCents, commission.data.commissionBps) : null;

  function ouvrir() {
    setErreur(null);
    setNet("");
    setConditions("");
    setEditing(true);
  }

  function envoyer() {
    setErreur(null);
    createOffer.mutate(
      {
        id: q.id,
        offer: { netCents, ...(conditions.trim() ? { conditions: conditions.trim() } : {}) },
      },
      {
        onSuccess: () => {
          setAConfirmer(false);
          setEditing(false);
          toast.success(
            `Offre envoyée à ${client}`,
            `Au nom de ${chef?.displayName ?? "son batch cooker"}. Il la voit dans son espace.`,
          );
        },
        onError: (e) => setErreur(quoteError(e)),
      },
    );
  }

  /** Classer sans suite : l'offre en attente est retirée, et c'est définitif. */
  function classer() {
    update.mutate(
      { id: q.id, patch: { status: "closed" } },
      {
        onSuccess: () => {
          setAClasser(false);
          toast.success("Demande classée sans suite", `${client} en est averti par email.`);
        },
        onError: (e) => toast.error("La demande n'a pas été classée", quoteError(e)),
      },
    );
  }

  function prendreEnCharge() {
    update.mutate(
      { id: q.id, patch: { status: "in_review" } },
      {
        onSuccess: () => toast.success("Demande prise en charge"),
        onError: (e) => toast.error("Le statut n'a pas changé", quoteError(e)),
      },
    );
  }

  const ouverte = etape !== null && etape !== "acceptee";
  const selecteur = <QuoteChefAssignment quote={q} />;
  const jeMenOccupe = q.status === "submitted" && (
    <button
      type="button"
      onClick={prendreEnCharge}
      disabled={update.isPending}
      className="btn btn-outline min-h-10"
    >
      {update.isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      ) : (
        <Check className="h-4 w-4" aria-hidden />
      )}
      Je m&apos;en occupe
    </button>
  );

  let panneau: ReactNode;
  if (editing && chef) {
    panneau = (
      <OfferEditor
        chefName={chef.displayName}
        net={net}
        onNet={setNet}
        conditions={conditions}
        onConditions={setConditions}
        commissionBps={commission.data?.commissionBps ?? null}
        erreur={aConfirmer ? null : erreur}
        enCours={createOffer.isPending}
        onEnvoyer={() => setAConfirmer(true)}
        onAnnuler={() => setEditing(false)}
      />
    );
  } else if (etape === "a_attribuer") {
    const decline = q.status === "chef_declined";
    panneau = (
      <>
        <Etape titre={decline ? "Lui trouver un autre batch cooker" : "Lui trouver un batch cooker"}>
          {decline && (
            <p className="mt-2 rounded-md bg-danger-soft px-2.5 py-2 text-xs leading-relaxed text-ink-mid">
              {q.chefDeclineReason
                ? `Le batch cooker a décliné : « ${q.chefDeclineReason} »`
                : "Le batch cooker a décliné, sans donner de raison."}
            </p>
          )}
        </Etape>
        {selecteur}
        <div>
          <button type="button" disabled className="btn btn-navy min-h-10 w-full">
            <Calculator className="h-4 w-4" aria-hidden /> Chiffrer l&apos;offre
          </button>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
            L&apos;offre part au nom du batch cooker : choisissez-le d&apos;abord.
          </p>
        </div>
        {jeMenOccupe}
      </>
    );
  } else if (etape === "a_chiffrer" && chef) {
    panneau = (
      <>
        <Etape titre="Chiffrer l’offre">
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            {q.status === "declined"
              ? `Le client a refusé la dernière offre : ${chef.displayName} peut en refaire une.`
              : q.status === "in_review"
                ? `Quelqu’un de l’équipe s’en occupe. ${chef.displayName} n’a pas encore répondu au client.`
                : `${chef.displayName} n’a pas encore répondu au client.`}
          </p>
        </Etape>
        {selecteur}
        <button type="button" onClick={ouvrir} className="btn btn-navy min-h-10 w-full">
          <Calculator className="h-4 w-4" aria-hidden /> Chiffrer au nom de {chef.displayName}
        </button>
        {jeMenOccupe}
        <PastOffers offers={passees} />
      </>
    );
  } else if (etape === "chez_client" && offre) {
    panneau = (
      <>
        <OfferSummary offer={offre} chefName={chef?.displayName ?? null} />
        <p className="text-xs leading-relaxed text-ink-soft">
          La balle est chez le client. S&apos;il accepte, la prestation est créée.
        </p>
        {changerChef ? (
          <div className="border-t border-[rgba(0,35,75,0.08)] pt-3">{selecteur}</div>
        ) : (
          <button
            type="button"
            onClick={() => setChangerChef(true)}
            className="inline-flex min-h-10 items-center gap-1.5 self-start text-xs font-semibold text-terra-ink hover:underline"
          >
            <UserRoundCog className="h-3.5 w-3.5" aria-hidden /> Changer de batch cooker
          </button>
        )}
        <PastOffers offers={passees} />
      </>
    );
  } else if (etape === "acceptee" && acceptee) {
    panneau = (
      <>
        <OfferSummary offer={acceptee} chefName={chef?.displayName ?? null} booking={q.booking} />
        {chef && <LienFiche chef={chef} />}
        <PastOffers offers={passees} />
      </>
    );
  } else {
    // Retirée par le client, ou classée par la maison : plus rien à faire.
    panneau = (
      <>
        <Etape titre={q.status === "closed" ? "Classée sans suite" : "Retirée par le client"}>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">{quoteStatusHint[q.status]}</p>
        </Etape>
        {chef && <LienFiche chef={chef} />}
        <PastOffers offers={passees} />
      </>
    );
  }

  return (
    <article
      className={cn(
        "card grid grid-cols-1 gap-6 p-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-7 lg:p-6",
        pointee && "ring-2 ring-terra/50",
      )}
    >
      <QuoteFacts quote={q} />

      <section
        aria-label="Ce que l’équipe a à faire"
        className="flex flex-col gap-3.5 rounded-lg bg-cream-soft p-4 lg:p-[18px]"
      >
        {panneau}
        {ouverte && !editing && (
          <button
            type="button"
            onClick={() => setAClasser(true)}
            disabled={update.isPending}
            className="inline-flex min-h-10 items-center gap-1.5 self-start text-xs font-semibold text-danger hover:underline disabled:opacity-50"
          >
            <Archive className="h-3.5 w-3.5" aria-hidden /> Classer sans suite
          </button>
        )}
      </section>

      {/* Classer : l'offre en attente disparaît, et rien ne revient en arrière. */}
      <ConfirmDialog
        open={aClasser}
        onClose={() => setAClasser(false)}
        onConfirm={classer}
        pending={update.isPending}
        tone="danger"
        title={`Classer la demande de ${client} sans suite ?`}
        lead={
          offre
            ? `L'offre de ${centsToEuros(offre.clientPriceCents)} qui attend sa réponse est retirée, et il reçoit un email.`
            : `${client} reçoit un email lui disant que Lab’s Food ne donnera pas suite.`
        }
        detail={
          chef
            ? `${chef.displayName} est prévenu lui aussi. Une demande classée ne se rouvre pas et ne se réaffecte plus.`
            : "Une demande classée ne se rouvre pas et ne se réaffecte plus."
        }
        confirmLabel="Classer sans suite"
      />

      {/* L'offre part chez le client : on montre d'abord ce qu'il lira. */}
      <ConfirmDialog
        open={aConfirmer}
        onClose={() => setAConfirmer(false)}
        onConfirm={envoyer}
        pending={createOffer.isPending}
        error={erreur}
        title={`Envoyer cette offre à ${client} ?`}
        lead={
          apercu
            ? `Il verra ${centsToEuros(apercu.clientPriceCents)}, soit ${centsToEuros(
                apercu.afterTaxCreditCents,
              )} à sa charge après le crédit d'impôt, au nom de ${
                chef?.displayName ?? "son batch cooker"
              }. S'il accepte, la prestation est créée.`
            : ""
        }
        detail={
          conditions.trim()
            ? `Vos conditions partiront telles quelles : « ${conditions.trim()} »`
            : "Aucune condition : le client ne verra que les montants. Une phrase sur ce qui est compris évite un aller-retour."
        }
        confirmLabel="Envoyer l'offre"
      />
    </article>
  );
}

/** Le titre du panneau : ce qu'il reste à faire, dit en clair. */
function Etape({ titre, children }: { titre: string; children?: ReactNode }) {
  return (
    <div>
      <h4 className="font-display text-base font-bold leading-snug text-navy">{titre}</h4>
      {children}
    </div>
  );
}

function LienFiche({ chef }: { chef: NonNullable<Quote["assignedChef"]> }) {
  return (
    <Link
      href={`/batchcookers/${chef.chefProfileId}`}
      className="inline-flex min-h-10 items-center gap-1 self-start text-xs font-semibold text-terra-ink hover:underline"
    >
      Voir la fiche de {chef.displayName}
      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
    </Link>
  );
}
