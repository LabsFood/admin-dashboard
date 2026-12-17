"use client";

import { useState } from "react";
import posthog from "posthog-js";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import InfoPopover from "@/components/ui/InfoPopover";
import ReasonDialog from "@/components/ui/ReasonDialog";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import { useWaiveCancellationCharge, type CancellationCharge } from "@/lib/api/bookings";
import { formatDateLong } from "@/lib/utils";
import { MontantHtTvaTtc, taux } from "./montants";

/* ─────────────────────────────────────────────────────────────────────────────
   Les frais d'une annulation tardive du client (maquette 3) : leur état, leurs
   montants HT, TVA et TTC figés à l'annulation, et la dispense sur justificatif
   (article 16.5 des CGV) — des frais déjà payés sont alors remboursés en entier.
   ───────────────────────────────────────────────────────────────────────────── */

const ETATS: Record<string, { label: string; tone: BadgeTone }> = {
  attente: { label: "Justificatif attendu", tone: "warning" },
  due: { label: "À débiter", tone: "warning" },
  processing: { label: "Débit en cours", tone: "info" },
  failed: { label: "Carte refusée", tone: "danger" },
  paid: { label: "Frais réglés", tone: "success" },
  waived: { label: "Frais levés", tone: "neutral" },
};

export default function FraisAnnulationCarte({ charge: c }: { charge: CancellationCharge }) {
  const toast = useToast();
  const lever = useWaiveCancellationCharge();
  const [ouvert, setOuvert] = useState(false);
  const etat = c.status === "due" && c.holdUntil ? "attente" : c.status;
  const { label, tone } = ETATS[etat];

  return (
    <section className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-1 font-display text-base font-bold text-navy">
          Annulation tardive
          <InfoPopover label="D’où viennent ces frais ?">
            Le client a annulé à moins de 48 h du début : 50 % du prix, 100 % à moins de 24 h
            (article 16 des CGV). Payés, ils passent au batch cooker comme une prestation :
            commission retenue, net versé dans son autofacture.
          </InfoPopover>
        </h3>
        <Badge tone={tone} dot>
          {label}
        </Badge>
      </div>
      <p className="mt-1 text-[12.5px] text-ink-soft">
        Annulée par le client le {formatDateLong(c.cancelledAt)} · {taux(c.shareBps)}
      </p>
      <MontantHtTvaTtc
        ht={c.amountHtCents}
        tva={c.amountVatCents}
        ttc={c.amountTtcCents}
        tauxBps={c.vatRateBps}
      />
      <p className="mt-2.5 text-[12.5px] leading-relaxed text-ink-mid">
        {etat === "attente" && (
          <>
            Motif grave déclaré : « {c.claimedReason} ». Rien n’est débité avant le{" "}
            {formatDateLong(c.holdUntil!)} ; sans dispense, la carte est débitée ce jour-là.
          </>
        )}
        {etat === "failed" && "Le client peut régler depuis sa fiche."}
        {etat === "paid" &&
          "Facture émise ; le net passera au batch cooker dans sa prochaine autofacture."}
        {etat === "waived" && (
          <>
            Levés le {c.waivedAt ? formatDateLong(c.waivedAt) : "—"}
            {c.waivedReason ? ` : « ${c.waivedReason} »` : ""}.
          </>
        )}
      </p>
      {etat !== "waived" && etat !== "processing" && (
        <p className="mt-2 text-[12.5px] text-ink-mid">
          Justificatif d’empêchement grave reçu ?{" "}
          <button
            type="button"
            onClick={() => setOuvert(true)}
            className="font-semibold text-navy underline underline-offset-2"
          >
            Dispenser
          </button>
          {etat === "paid" ? " : les frais sont remboursés en entier." : "."}
        </p>
      )}

      <ReasonDialog
        open={ouvert}
        onClose={() => setOuvert(false)}
        title="Dispenser le client de ces frais ?"
        lead={
          etat === "paid"
            ? "Les frais déjà payés sont remboursés en entier sur sa carte. Le motif est inscrit au journal."
            : "Rien ne sera débité. Le motif est inscrit au journal."
        }
        placeholder="Ex. : hospitalisation, certificat reçu le 15/01"
        confirmLabel="Dispenser"
        minLength={5}
        maxLength={500}
        pending={lever.isPending}
        error={lever.error ? adminErrorMessage(lever.error) : null}
        onConfirm={(reason) =>
          lever.mutate(
            { id: c.id, reason },
            {
              onSuccess: () => {
                posthog.capture("cancellation_fee_waived", { status: c.status });
                setOuvert(false);
                toast.success("Frais levés", "Le client ne paie rien.");
              },
            },
          )
        }
      />
    </section>
  );
}
