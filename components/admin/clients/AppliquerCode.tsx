"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { codePropre, euros, pourcent, reduction, surQuoi } from "@/components/admin/codes/outils";
import { Champ, Etiquette, Obligatoire, Selection } from "@/components/admin/codes/pieces";
import Drawer from "@/components/ui/Drawer";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toaster";
import { Button } from "@/components/uistacks/button";
import {
  useApplyClientCode,
  usePreviewClientCode,
  type ClientCodeBooking,
  type CodePreview,
} from "@/lib/api/codes";
import { adminErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";

const ATTENTE_MS = 400;

/** Appliquer un code promo ou une carte cadeau à la place du client, en voyant le prix d'abord. */
export default function AppliquerCode({
  id,
  nom,
  bookings,
  onClose,
}: {
  id: string;
  nom: string;
  bookings: ClientCodeBooking[];
  onClose: () => void;
}) {
  const toast = useToast();
  const appliquer = useApplyClientCode(id);
  const formulaire = useId();
  const [saisie, setSaisie] = useState("");
  const [code, setCode] = useState("");
  const [surReservation, setSurReservation] = useState(bookings.length > 0);
  const [bookingId, setBookingId] = useState(bookings[0]?.id ?? "");

  // L'aperçu part quand on arrête d'écrire, pas à chaque lettre.
  useEffect(() => {
    const t = setTimeout(() => setCode(codePropre(saisie)), ATTENTE_MS);
    return () => clearTimeout(t);
  }, [saisie]);

  const demande =
    code.length >= 4 ? { code, ...(surReservation && bookingId && { bookingId }) } : null;
  const apercu = usePreviewClientCode(id, demande);
  const aJour = codePropre(saisie) === code;
  const pret = !!apercu.data && !apercu.isError && aJour && !!demande;

  const envoyer = (e: FormEvent) => {
    e.preventDefault();
    if (!pret || appliquer.isPending) return;
    appliquer.mutate(demande, {
      onSuccess: () => {
        toast.success("Code appliqué", `${nom} est prévenu par une notification.`);
        onClose();
      },
    });
  };

  return (
    <Drawer
      open
      onClose={onClose}
      eyebrow={nom}
      title="Appliquer un code"
      footer={
        <div className="space-y-3">
          {appliquer.error && (
            <p role="alert" className="text-[13px] text-danger">
              {adminErrorMessage(appliquer.error)}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" form={formulaire} disabled={!pret} loading={appliquer.isPending}>
              Appliquer le code
            </Button>
          </div>
        </div>
      }
    >
      <form id={formulaire} noValidate onSubmit={envoyer} className="space-y-4">
        <Obligatoire />
        <Champ
          label="Code promo ou carte cadeau"
          required
          value={saisie}
          onChange={setSaisie}
          maxLength={40}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className="uppercase"
          erreur={aJour && demande && apercu.isError ? adminErrorMessage(apercu.error) : false}
        />
        <div role="radiogroup" aria-label="Appliquer à">
          <Etiquette requis>Appliquer à</Etiquette>
          <div className="grid grid-cols-2 gap-3">
            <Choix
              nom={formulaire}
              choisi={surReservation}
              disabled={bookings.length === 0}
              onChange={() => setSurReservation(true)}
              titre="Une réservation"
              detail={bookings.length === 0 ? "Aucune n’est à payer" : "Le prix change tout de suite"}
            />
            <Choix
              nom={formulaire}
              choisi={!surReservation}
              onChange={() => setSurReservation(false)}
              titre="Le client"
              detail="Pour sa prochaine réservation"
            />
          </div>
        </div>
        {surReservation && (
          <Selection
            label="Réservation"
            requis
            value={bookingId}
            onChange={setBookingId}
            options={bookings.map((b) => ({ id: b.id, label: seance(b) }))}
          />
        )}
        {demande && aJour && !apercu.isError && (
          <section aria-live="polite" className="card p-4">
            {apercu.data ? (
              <Apercu nom={nom} code={code} a={apercu.data} />
            ) : (
              <Skeleton className="h-32 w-full" />
            )}
          </section>
        )}
        <p className="text-xs leading-relaxed text-ink-mid">
          Les conditions du code sont vérifiées. Le client est prévenu, et votre nom est noté au
          journal.
        </p>
      </form>
    </Drawer>
  );
}

/** Samedi 23 janvier, 9 h – 12 h, Camille R. */
function seance(b: ClientCodeBooking): string {
  const jour = new Date(b.startsAt).toLocaleDateString("fr-FR", {
    timeZone: "Europe/Paris",
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const horaire = b.timeSlot
    ?.split("-")
    .map((h) => {
      const [heure, minutes] = h.trim().split(":");
      return `${Number(heure)} h${minutes && minutes !== "00" ? ` ${minutes}` : ""}`;
    })
    .join(" – ");
  return [jour.charAt(0).toUpperCase() + jour.slice(1), horaire, b.chefName].filter(Boolean).join(", ");
}

function Choix({
  nom,
  titre,
  detail,
  choisi,
  disabled,
  onChange,
}: {
  nom: string;
  titre: string;
  detail: string;
  choisi: boolean;
  disabled?: boolean;
  onChange: () => void;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer gap-2.5 rounded-lg bg-paper px-3 py-3 ring-inset has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-terra",
        choisi ? "ring-2 ring-navy" : "ring-1 ring-[rgba(0,35,75,0.18)]",
        disabled && "cursor-not-allowed opacity-60",
      )}
    >
      <input
        type="radio"
        name={nom}
        checked={choisi}
        disabled={disabled}
        onChange={onChange}
        className="mt-0.5 h-4 w-4 shrink-0 accent-navy outline-none"
      />
      <span>
        <span className="block text-[13px] font-semibold text-navy">{titre}</span>
        <span className="mt-0.5 block text-xs text-ink-mid">{detail}</span>
      </span>
    </label>
  );
}

function Apercu({ nom, code, a }: { nom: string; code: string; a: CodePreview }) {
  if (a.beforeTtcCents === undefined)
    return (
      <p className="text-[13px] text-ink-mid">
        {a.type === "gift" ? (
          <>
            La carte s’ajoute au compte de {nom}. Solde :{" "}
            <strong className="text-navy">{euros(a.balanceCents ?? 0)}</strong>.
          </>
        ) : (
          <>
            {nom} aura{" "}
            <strong className="text-navy">
              {reduction(a.kind!, a.value!)} {surQuoi(a.kind!)}
            </strong>{" "}
            de moins sur sa prochaine réservation.
          </>
        )}
      </p>
    );
  return (
    <>
      <h3 className="mb-2 text-sm font-bold text-navy">Ce que paiera {nom}</h3>
      <dl>
        <Montant label="Total TTC">{euros(a.beforeTtcCents)}</Montant>
        {!!a.reductionCents && (
          <Montant
            label={`Code ${code}${a.kind === "percent" ? ` (− ${pourcent(a.value!)})` : ""}`}
          >
            {euros(-a.reductionCents)}
          </Montant>
        )}
        {!!a.reductionCents && (
          <Montant
            fort
            label="Nouveau total TTC"
            detail={`${euros(a.totalHtCents!)} HT, TVA ${pourcent(a.vatRateBps!)}`}
          >
            {euros(a.totalTtcCents!)}
          </Montant>
        )}
        {!!a.giftCents && (
          <>
            <Montant label="Carte cadeau">{euros(-a.giftCents)}</Montant>
            <Montant fort label="Reste à payer TTC">
              {euros(a.toPayCents!)}
            </Montant>
          </>
        )}
        {a.afterTaxCreditCents !== undefined && a.toPayCents !== 0 && (
          <Montant label="Après crédit d’impôt">{euros(a.afterTaxCreditCents)}</Montant>
        )}
      </dl>
    </>
  );
}

function Montant({
  label,
  detail,
  fort,
  children,
}: {
  label: string;
  detail?: string;
  fort?: boolean;
  children: string;
}) {
  return (
    <div
      className={cn(
        "flex justify-between gap-4 py-1.5 text-[13px]",
        fort && "border-t border-[rgba(0,35,75,0.08)] pt-2",
      )}
    >
      <dt className={fort ? "font-semibold text-navy" : "text-ink-mid"}>
        {label}
        {detail && <span className="block text-xs font-normal text-ink-soft">{detail}</span>}
      </dt>
      <dd className="whitespace-nowrap font-semibold tabular-nums text-navy">{children}</dd>
    </div>
  );
}
