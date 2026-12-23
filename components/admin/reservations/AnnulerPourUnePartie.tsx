"use client";

import { useState } from "react";
import posthog from "posthog-js";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import InfoPopover from "@/components/ui/InfoPopover";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import {
  useAdminCancellationTerms,
  useUpdateBooking,
  type Booking,
} from "@/lib/api/bookings";
import { cn } from "@/lib/utils";
import { MontantHtTvaTtc, eur, taux } from "./montants";

/* ─────────────────────────────────────────────────────────────────────────────
   Annuler depuis la console (CGV art. 16, maquette 3, MajorD 16-17/12).

   « Qui annule ? » : un client à moins de 48 h paie ses frais (50 %, 100 % sous
   24 h), sauf raison sérieuse et légitime justifiée, que la console lève ici
   avec un motif inscrit au journal. Si c'est le batch cooker ou Lab’s Food,
   personne ne doit rien. Le montant vient de l'API, jamais d'un calcul ici.
   ───────────────────────────────────────────────────────────────────────────── */

type Qui = "client" | "chef" | "labsfood";

/** Pourquoi le client ne doit rien : la raison vient de l'API, jamais supposée (cahier du 23/12). */
const RIEN_DU: Record<string, string> = {
  WITHDRAWAL_OPEN: "Rien n'est dû : le client est encore dans son délai de rétractation de 14 jours.",
  BEFORE_LOCK: "Rien n'est dû : plus de 48 h avant le début.",
  NOT_CONFIRMED: "Rien n'est dû : la prestation n'était pas confirmée.",
  NOTHING_TO_SHARE: "Rien n'est dû : le prix de la prestation est de 0 €.",
};

export default function AnnulerPourUnePartie({
  booking: b,
  open,
  onClose,
}: {
  booking: Booking;
  open: boolean;
  onClose: () => void;
}) {
  const toast = useToast();
  const update = useUpdateBooking();
  const termes = useAdminCancellationTerms(b.id, open && b.status === "confirmed");
  const [qui, setQui] = useState<Qui | null>(null);
  const [leve, setLeve] = useState(false);
  const [motif, setMotif] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);

  // Session expirée : le relais rend la page de connexion en 200. Ce n'est pas « rien n'est dû ».
  const t = typeof termes.data?.charge === "boolean" ? termes.data : undefined;
  const frais = t?.charge ? t : null;
  const carte = t?.card?.last4 ? `${t.card.brand ?? "carte"} •••• ${t.card.last4}` : null;

  const fermer = () => {
    setQui(null);
    setLeve(false);
    setMotif("");
    setErreur(null);
    onClose();
  };

  const confirmer = () => {
    if (b.status === "confirmed" && !qui) {
      setErreur("Indiquez qui annule.");
      return;
    }
    // Sans la réponse de l'API, on annulerait sans savoir ce que le client va payer.
    if (qui === "client" && !t) {
      setErreur("Les frais du client n'ont pas pu être chargés. Fermez puis rouvrez cette fenêtre.");
      return;
    }
    if (qui === "client" && frais && leve && motif.trim().length < 5) {
      setErreur("Le motif de la dispense est obligatoire (5 caractères au moins).");
      return;
    }
    setErreur(null);
    update.mutate(
      {
        id: b.id,
        patch: {
          status: "cancelled",
          ...(qui && qui !== "labsfood" && { cancelledOnBehalfOf: qui }),
          ...(qui === "client" && frais && leve && { cancellationFeeWaivedReason: motif.trim() }),
        },
      },
      {
        onSuccess: () => {
          posthog.capture("booking_cancelled_by_admin", {
            on_behalf_of: qui,
            fee: qui === "client" && !!frais,
            fee_waived: qui === "client" && !!frais && leve,
          });
          fermer();
          toast.success("Prestation annulée", "Le changement est inscrit au journal d'audit.");
        },
        onError: (e) => setErreur(adminErrorMessage(e)),
      },
    );
  };

  const choix: { v: Qui; titre: string; texte: string }[] = [
    {
      v: "client",
      titre: "Le client",
      texte: frais
        ? leve
          ? "Frais levés : le client ne paie rien."
          : `Frais de ${eur(frais.amountTtcCents)} TTC${carte ? ` débités sur sa ${carte}` : ""}.`
        : t
          ? (RIEN_DU[t.reason ?? ""] ?? "Rien n'est dû.")
          : "Frais non chargés : fermez puis rouvrez cette fenêtre avant d'annuler.",
    },
    { v: "chef", titre: "Le batch cooker", texte: "Rien n'est dû." },
    { v: "labsfood", titre: "Lab’s Food", texte: "Rien n'est dû." },
  ];

  return (
    <ConfirmDialog
      open={open}
      onClose={fermer}
      onConfirm={confirmer}
      pending={update.isPending}
      error={erreur}
      tone="danger"
      title="Passer cette réservation en « annulée » ?"
      lead="La prestation est annulée, quel que soit son état d'avancement, et le créneau est libéré."
      detail="Vous passez outre les règles habituelles, et le changement est inscrit au journal d'audit avec votre nom."
      confirmLabel={qui === "client" ? "Annuler pour le client" : "Annuler la prestation"}
    >
      {b.status === "confirmed" && (
        <div className="mt-4">
          <p className="flex items-center gap-1 text-[13px] font-semibold text-navy">
            Qui annule ?
            <InfoPopover label="Qui paie quoi ?">
              À moins de 48 h du début, un client qui annule paie 50 % du prix jusqu’à 24 h,
              100 % ensuite. Si c’est le batch cooker ou Lab’s Food qui annule, personne ne paie
              rien.
            </InfoPopover>
          </p>
          {termes.isPending ? (
            <Skeleton className="mt-2 h-32 rounded-[10px]" />
          ) : (
            <div className="mt-2 space-y-1.5" role="radiogroup" aria-label="Qui annule ?">
              {choix.map((c) => (
                <button
                  key={c.v}
                  type="button"
                  role="radio"
                  aria-checked={qui === c.v}
                  onClick={() => setQui(c.v)}
                  className={cn(
                    "flex w-full items-start gap-2.5 rounded-[10px] border px-3 py-2 text-left text-[12.5px] transition-colors",
                    qui === c.v
                      ? "border-navy bg-cream-soft"
                      : "border-cream-deep hover:border-ink-soft",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "mt-0.5 h-4 w-4 shrink-0 rounded-full border-2",
                      qui === c.v ? "border-navy bg-navy shadow-[inset_0_0_0_2px_#fff]" : "border-ink-soft",
                    )}
                  />
                  <span>
                    <span className="block text-[13px] font-semibold text-navy">{c.titre}</span>
                    <span className="text-ink-mid">{c.texte}</span>
                  </span>
                </button>
              ))}
            </div>
          )}

          {qui === "client" && frais && (
            <>
              <label className="mt-3 flex items-start gap-2 text-[13px] text-ink-mid">
                <input
                  type="checkbox"
                  checked={leve}
                  onChange={(e) => setLeve(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-navy"
                />
                <span>
                  <span className="font-semibold text-navy">
                    Raison sérieuse et légitime justifiée
                  </span>{" "}
                  <InfoPopover label="Quand lever les frais ?">
                    Maladie, hospitalisation, décès d’un proche, ou tout empêchement grave dont le
                    client vous a envoyé un justificatif (article 16.5 des CGV).
                  </InfoPopover>
                  <span className="block text-[12px] text-ink-soft">
                    Les frais sont levés : le client ne paie rien. Motif obligatoire, inscrit au
                    journal.
                  </span>
                </span>
              </label>
              {leve && (
                <textarea
                  value={motif}
                  onChange={(e) => setMotif(e.target.value)}
                  maxLength={500}
                  rows={2}
                  placeholder="Ex. : hospitalisation, certificat reçu le 15/01"
                  className="input-base mt-2"
                />
              )}
              <div className="mt-3 rounded-[10px] bg-cream-soft px-3 py-2.5">
                <p className="text-[12px] font-semibold text-ink-mid">
                  {taux(frais.shareBps)} du prix
                </p>
                <MontantHtTvaTtc
                  ht={frais.amountHtCents}
                  tva={frais.amountVatCents}
                  ttc={frais.amountTtcCents}
                  tauxBps={frais.vatRateBps}
                  libelleTtc="Frais du client, TTC"
                />
              </div>
            </>
          )}
        </div>
      )}
    </ConfirmDialog>
  );
}
