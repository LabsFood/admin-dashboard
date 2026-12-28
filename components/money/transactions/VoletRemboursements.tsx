"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ReceiptText } from "lucide-react";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import InfoPopover from "@/components/ui/InfoPopover";
import { useToast } from "@/components/ui/Toaster";
import { Pages, usePages } from "@/components/admin/clients/Carte";
import { adminErrorMessage } from "@/lib/api/errors";
import { centimes } from "@/lib/api/money";
import {
  aRegulariser,
  useNameFault,
  usePaymentIncidents,
  useUpdatePaymentIncident,
  type PaymentIncident,
} from "@/lib/api/payment-incidents";
import { Corps } from "./Cadre";
import { Montant } from "./Montant";
import { dateMoyenne } from "./outils";

/* ── Remboursements et contestations ───────────────────────────────────────── */

const NATURE: Record<PaymentIncident["kind"], string> = {
  refund: "Remboursement",
  reprise: "Reprise par l’URSSAF",
  dispute: "Contestation bancaire",
};

function etat(i: PaymentIncident): { label: string; tone: BadgeTone } {
  if (i.kind === "dispute") {
    if (i.status === "open") return { label: "Contestée", tone: "danger" };
    if (i.status === "won") return { label: "Gagnée", tone: "success" };
    if (i.faultDue) return { label: "À trancher", tone: "warning" };
    // Un abonnement : personne d'autre que Lab’s Food ne peut la supporter.
    if (!i.fault) return { label: "Perdue", tone: "neutral" };
    if (!aRegulariser(i)) return { label: "Tranchée", tone: "success" };
  }
  return aRegulariser(i)
    ? { label: "À régulariser", tone: "warning" }
    : { label: "Régularisé", tone: "success" };
}

/** Ce que devient la part du batch cooker, en une phrase. */
function part(i: PaymentIncident): string {
  if (i.kind === "dispute" && i.fault !== "chef") {
    if (i.status === "open")
      return "Répondez dans Stripe avant la date limite. Rien n’est retiré au batch cooker.";
    if (i.faultDue) return "Lab’s Food a avancé la somme. Qui la supporte ?";
    return `${i.fault ? "Supportée par Lab’s Food. " : ""}Rien n’a été retiré au batch cooker.`;
  }
  return `${i.fault ? "Supportée par le batch cooker. " : ""}${reprise(i)}`;
}

function reprise(i: PaymentIncident): string {
  if (i.chefShareCents === 0) return "Aucune part du batch cooker à reprendre.";
  const montant = `Part du batch cooker : ${centimes(i.chefShareCents)}`;
  if (i.recoveryStatus === "pending") return `${montant}, à récupérer (déjà versée).`;
  return i.recoveryReference
    ? `${montant}, récupérée (${i.recoveryReference}).`
    : `${montant}, retirée de son versement.`;
}

export function VoletRemboursements() {
  const query = usePaymentIncidents("all");
  // Ce qui attend l'équipe d'abord ; dans chaque groupe, le plus récent en tête.
  const lignes = [...(query.data?.items ?? [])].sort(
    (a, b) => Number(aRegulariser(b)) - Number(aRegulariser(a)),
  );
  const { visibles, pages } = usePages(lignes);

  return (
    <div className="space-y-4">
      <p className="flex items-center gap-1 text-xs text-ink-mid">
        Un remboursement réduit la part du batch cooker dans la même proportion.
        <InfoPopover label="Que faut-il régulariser ?">
          Une contestation perdue à trancher, un avoir à émettre pour le client, ou une part déjà versée au batch cooker que Stripe n’a
          pas pu reprendre.
        </InfoPopover>
      </p>
      <Corps
        query={{ ...query, data: query.data?.items }}
        vide={{
          Icon: ReceiptText,
          title: "Aucun remboursement",
          text: "Les remboursements, reprises de l’URSSAF et contestations bancaires s’affichent ici.",
        }}
      >
        <ul className="space-y-2">
          {visibles.map((i) => (
            <LigneRemboursement key={i.id} incident={i} />
          ))}
        </ul>
        <Pages {...pages} nom="remboursements" />
      </Corps>
    </div>
  );
}

type Champ = "creditNoteNumber" | "recoveryReference";

const CHAMPS: Record<Champ, { label: string; exemple: string; max: number; fait: string }> = {
  creditNoteNumber: {
    label: "Numéro de l’avoir",
    exemple: "Ex. : AV-2026-0004",
    max: 64,
    fait: "Avoir noté.",
  },
  recoveryReference: {
    label: "Comment la part a été récupérée",
    exemple: "Ex. : virement reçu le 28/12",
    max: 255,
    fait: "Part notée comme récupérée.",
  },
};

function LigneRemboursement({ incident: i }: { incident: PaymentIncident }) {
  const toast = useToast();
  const noter = useUpdatePaymentIncident();
  const [champ, setChamp] = useState<Champ | null>(null);
  const [valeur, setValeur] = useState("");
  const { label, tone } = etat(i);
  const ouvrir = (c: Champ | null) => {
    noter.reset();
    setValeur("");
    setChamp(c);
  };

  const enregistrer = (e: FormEvent) => {
    e.preventDefault();
    if (!champ || !valeur.trim()) return;
    noter.mutate(
      { id: i.id, [champ]: valeur.trim() },
      {
        onSuccess: () => {
          toast.success(CHAMPS[champ].fait);
          ouvrir(null);
        },
      },
    );
  };

  return (
    <li className="card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-navy">
            {[i.booking ? (i.booking.reference ?? "Réservation") : "Abonnement", i.booking?.clientName, i.chef.name]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p className="mt-0.5 text-xs text-ink-soft">
            {NATURE[i.kind]} du {dateMoyenne(i.createdAt)}
            {i.status === "open" && " · en cours chez la banque"}
            {i.kind === "dispute" && i.status === "lost" && " · perdue"}
            {i.creditNoteNumber && ` · avoir ${i.creditNoteNumber}`}
          </p>
          <p className="mt-1 text-xs text-ink-mid">{part(i)}</p>
        </div>
        <div className="shrink-0 text-right">
          <Badge tone={tone} dot>
            {label}
          </Badge>
          {i.vatRateBps !== null && i.amountHtCents !== null && i.amountVatCents !== null ? (
            <Montant
              item={{
                amountTtcCents: i.amountCents,
                amountHtCents: i.amountHtCents,
                amountVatCents: i.amountVatCents,
                vatRateBps: i.vatRateBps,
              }}
            />
          ) : (
            <span className="block text-sm font-semibold tabular-nums text-navy">
              {centimes(i.amountCents)} TTC
            </span>
          )}
        </div>
      </div>

      {champ ? (
        <form onSubmit={enregistrer} className="mt-3 flex flex-wrap items-end gap-2">
          <label className="min-w-0 flex-1 text-xs font-semibold text-navy">
            {CHAMPS[champ].label} <span className="text-danger">*</span>
            <input
              autoFocus
              required
              value={valeur}
              maxLength={CHAMPS[champ].max}
              onChange={(e) => setValeur(e.target.value)}
              placeholder={CHAMPS[champ].exemple}
              className="input-base mt-1"
            />
          </label>
          <button
            type="submit"
            disabled={noter.isPending || !valeur.trim()}
            className="btn btn-navy btn-sm min-h-10"
          >
            {noter.isPending ? "Enregistrement…" : "Enregistrer"}
          </button>
          <button
            type="button"
            onClick={() => ouvrir(null)}
            disabled={noter.isPending}
            className="btn btn-outline btn-sm min-h-10"
          >
            Annuler
          </button>
          {noter.error && (
            <p role="alert" className="w-full text-xs text-danger">
              {adminErrorMessage(noter.error)}
            </p>
          )}
        </form>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2 empty:hidden">
          {i.faultDue && <QuiSupporte incident={i} />}
          {i.creditNoteDue && (
            <button
              type="button"
              onClick={() => ouvrir("creditNoteNumber")}
              className="btn btn-navy btn-sm min-h-10"
            >
              Saisir l’avoir
            </button>
          )}
          {i.recoveryStatus === "pending" && (
            <button
              type="button"
              onClick={() => ouvrir("recoveryReference")}
              className="btn btn-outline btn-sm min-h-10"
            >
              Part récupérée
            </button>
          )}
          {i.booking && i.status === "open" && (
            <Link href={`/reservations/${i.booking.id}`} className="btn btn-outline btn-sm min-h-10">
              Ouvrir la réservation
            </Link>
          )}
        </div>
      )}
    </li>
  );
}

/** Une contestation perdue : l'équipe dit qui la supporte, une seule fois. */
function QuiSupporte({ incident: i }: { incident: PaymentIncident }) {
  const toast = useToast();
  const trancher = useNameFault();
  const [confirme, setConfirme] = useState(false);
  const nom = i.chef.name ?? "ce batch cooker";
  const erreur = trancher.error ? adminErrorMessage(trancher.error) : null;

  const choisir = (fault: "chef" | "platform") =>
    trancher.mutate(
      { id: i.id, fault },
      {
        onSuccess: (tranche) => {
          setConfirme(false);
          toast.success(
            fault === "platform"
              ? "Lab’s Food supporte cette contestation."
              : tranche.recoveryStatus === "pending"
                ? "C’est noté. Sa part reste à récupérer."
                : "Sa part est reprise.",
          );
        },
      },
    );

  return (
    <>
      <button
        type="button"
        onClick={() => choisir("platform")}
        disabled={trancher.isPending}
        className="btn btn-navy btn-sm min-h-10"
      >
        Lab’s Food
      </button>
      <button
        type="button"
        onClick={() => {
          trancher.reset();
          setConfirme(true);
        }}
        disabled={trancher.isPending}
        className="btn btn-outline btn-sm min-h-10"
      >
        Le batch cooker
      </button>
      <InfoPopover label="Qui doit la supporter ?">
        Le batch cooker seulement s’il est en faute : sa part de la somme lui est alors reprise.
      </InfoPopover>
      {erreur && !confirme && (
        <p role="alert" className="w-full text-xs text-danger">
          {erreur}
        </p>
      )}
      <ConfirmDialog
        open={confirme}
        onClose={() => setConfirme(false)}
        onConfirm={() => choisir("chef")}
        title={`Reprendre la part de ${nom} ?`}
        lead="Sa part de cette session est retirée de son versement, ou reprise s’il a déjà été payé. Il est prévenu. Ce choix ne se change plus."
        confirmLabel="Reprendre sa part"
        pending={trancher.isPending}
        error={erreur}
      />
    </>
  );
}
