"use client";

import { useState } from "react";
import { Lock, Tag } from "lucide-react";
import { euros, jourLong, jourMois, reduction, surQuoi } from "@/components/admin/codes/outils";
import { useToast } from "@/components/ui/Toaster";
import { Button } from "@/components/uistacks/button";
import {
  useClientCodes,
  useUnblockClientCodes,
  type ClientCodes,
  type DiscountSource,
} from "@/lib/api/codes";
import { adminErrorMessage } from "@/lib/api/errors";
import AppliquerCode from "./AppliquerCode";
import { Carte, CarteEnAttente, Vide } from "./Carte";

const TITRE = "Codes et cartes cadeaux";
const ORIGINE: Record<DiscountSource, string> = {
  campaign: "Code de l’équipe",
  referral_referee: "Parrainage (filleul)",
  referral_sponsor: "Parrainage (parrain)",
};

/** Débloquer la saisie d'un client, lui appliquer un code, voir son solde. */
export default function Codes({
  id,
  nom,
  archived,
}: {
  /** L'identifiant de la fiche, pas du compte. */
  id: string;
  nom: string;
  archived: boolean;
}) {
  const codes = useClientCodes(id);
  const [ouvert, setOuvert] = useState(false);
  const c = codes.data;

  if (!c)
    return codes.isLoadingError ? (
      // Un compte archivé ne prend plus de code : rien à montrer.
      archived ? null : (
        <Carte titre={TITRE}>
          <Vide>{adminErrorMessage(codes.error)}</Vide>
        </Carte>
      )
    ) : (
      <CarteEnAttente titre={TITRE} />
    );

  return (
    <Carte
      titre={TITRE}
      action={
        !archived && (
          <Button variant="outline" size="sm" leadingIcon={<Tag />} onClick={() => setOuvert(true)}>
            Appliquer un code
          </Button>
        )
      }
    >
      {c.attempts.blockedUntil && !archived && <Blocage id={id} attempts={c.attempts} />}
      <dl className="mt-2 divide-y divide-[rgba(0,35,75,0.07)]">
        <Info
          label="Solde de ses cartes cadeaux"
          detail={
            c.giftCards.firstExpiresAt && c.giftCards.balanceCents > 0
              ? `Valable jusqu’au ${jourLong(c.giftCards.firstExpiresAt)}`
              : undefined
          }
        >
          {euros(c.giftCards.balanceCents)}
        </Info>
        {c.waiting.slice(0, 5).map((w, i) => (
          <Info key={i} label="Pour sa prochaine réservation" detail={w.code ?? ORIGINE[w.source]}>
            {reduction(w.kind, w.value)} {surQuoi(w.kind)}
          </Info>
        ))}
        <Info label="Dernier code utilisé">
          {c.lastReduction
            ? `${c.lastReduction.code ?? ORIGINE[c.lastReduction.source]}, le ${jourMois(c.lastReduction.createdAt)}`
            : "Aucun"}
        </Info>
      </dl>
      {ouvert && <AppliquerCode id={id} nom={nom} bookings={c.bookings} onClose={() => setOuvert(false)} />}
    </Carte>
  );
}

function Blocage({ id, attempts }: { id: string; attempts: ClientCodes["attempts"] }) {
  const toast = useToast();
  const debloquer = useUnblockClientCodes(id);
  const heure = new Date(attempts.blockedUntil!).toLocaleTimeString("fr-FR", {
    timeZone: "Europe/Paris",
    hour: "numeric",
    minute: "2-digit",
  });
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-warning-soft px-4 py-3">
      <p className="flex gap-2.5 text-[13px] text-ink-mid">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-navy" aria-hidden />
        <span>
          <span className="block font-semibold text-navy">
            Saisie bloquée jusqu’à {heure.replace(":", " h ")}
          </span>
          {attempts.failures} codes faux de suite.
        </span>
      </p>
      <Button
        size="sm"
        loading={debloquer.isPending}
        onClick={() =>
          debloquer.mutate(undefined, {
            onSuccess: () => toast.success("Saisie débloquée", "Le client peut réessayer tout de suite."),
            onError: (e) => toast.error("Déblocage impossible", adminErrorMessage(e)),
          })
        }
      >
        Débloquer
      </Button>
    </div>
  );
}

function Info({
  label,
  detail,
  children,
}: {
  label: string;
  detail?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3 text-[13px]">
      <dt className="text-ink-mid">
        {label}
        {detail && <span className="block text-xs text-ink-soft">{detail}</span>}
      </dt>
      <dd className="text-right font-semibold tabular-nums text-navy">{children}</dd>
    </div>
  );
}
