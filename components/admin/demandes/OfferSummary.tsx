"use client";

import type { ReactNode } from "react";
import Badge from "@/components/ui/Badge";
import { useAllergens } from "@/lib/api/referentials";
import {
  centsToEuros,
  dayLabel,
  offerStatusLabel,
  heuresDites,
  type Quote,
  type QuoteOffer,
} from "@/lib/api/quotes";
import { dateCourte } from "./triage";

/**
 * Une offre, telle que le client la lit : le prix en grand, ce qu'il paie
 * après le crédit d'impôt, puis ce qui revient à chacun. Les montants viennent
 * de l'offre enregistrée, jamais d'un recalcul : c'est elle qui fait foi.
 */
export function OfferSummary({
  offer,
  chefName,
  booking,
}: {
  offer: QuoteOffer;
  chefName: string | null;
  booking?: Quote["booking"];
}) {
  const acceptee = offer.status === "accepted";
  const quand = acceptee
    ? offer.decidedAt && `acceptée le ${dateCourte(offer.decidedAt)}`
    : offer.viewedAt
      ? `vue le ${dateCourte(offer.viewedAt)}`
      : `envoyée le ${dateCourte(offer.createdAt)}`;

  return (
    <div>
      <p className="text-xs font-semibold text-ink-soft">
        Offre{chefName ? ` de ${chefName}` : ""}
        {quand && ` · ${quand}`}
      </p>
      <p className="mt-2 font-display text-[30px] font-bold leading-none text-navy tabular-nums">
        {centsToEuros(offer.clientPriceCents)}
      </p>
      <p className="mt-1.5 text-[13px] text-ink-mid">
        soit {centsToEuros(offer.afterTaxCreditCents)} après crédit d&apos;impôt
      </p>

      <dl className="mt-3 space-y-1.5 border-t border-[rgba(0,35,75,0.08)] pt-2.5 text-[13px] text-ink-mid">
        <Ligne label="Net batch cooker">
          <span className="font-mono font-medium tabular-nums">{centsToEuros(offer.netCents)}</span>
        </Ligne>
        {/* La TVA a sa ligne : dans la commission, 1,76 € se lisait 2,94 € (cahier du 23/12). */}
        <Ligne label={`Commission (${(offer.commissionBps / 100).toLocaleString("fr-FR")} %)`}>
          <span className="font-mono font-medium tabular-nums">
            {centsToEuros((offer.htCents ?? offer.clientPriceCents) - offer.netCents)}
          </span>
        </Ligne>
        {offer.vatCents != null && offer.vatRateBps != null && (
          <Ligne label={`TVA (${(offer.vatRateBps / 100).toLocaleString("fr-FR")} %)`}>
            <span className="font-mono font-medium tabular-nums">{centsToEuros(offer.vatCents)}</span>
          </Ligne>
        )}
        {offer.proposedDate && (
          <Ligne label="Date proposée">
            {dayLabel(offer.proposedDate)}
            {offer.proposedStartTime && (
              <span className="block text-right text-xs font-normal text-ink-soft">
                {heuresDites(offer.proposedStartTime, offer.proposedEndTime)}
              </span>
            )}
          </Ligne>
        )}
        {!acceptee && <Ligne label="Valable jusqu’au">{dayLabel(offer.validUntil)}</Ligne>}
      </dl>

      {acceptee && booking && (
        <p className="mt-3 text-[13px] font-semibold text-navy">
          Prestation {booking.reference ?? ""} ·{" "}
          {new Date(booking.startsAt).toLocaleString("fr-FR", {
            day: "numeric",
            month: "long",
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Europe/Paris",
          })}
        </p>
      )}

      {offer.conditions && (
        <p className="mt-3 whitespace-pre-line text-xs italic leading-relaxed text-ink-mid">
          « {offer.conditions} »
        </p>
      )}
      <OfferDishList offer={offer} />
    </div>
  );
}

/**
 * Les plats de l'offre (sur-mesure, 15/11) : plats et menus du batch cooker, et
 * plats express écrits pour la demande. L'avertissement allergie ne bloque rien :
 * le client et le batch cooker sont invités à en parler dans leur fil.
 */
function OfferDishList({ offer }: { offer: QuoteOffer }) {
  const allergens = useAllergens().data ?? [];
  const dishes = offer.dishes ?? [];
  if (dishes.length === 0) return null;
  const label = (code: string) => allergens.find((a) => a.code === code)?.label ?? code;
  const conflictOf = (id: string) =>
    offer.allergy?.conflicts.find((c) => c.mealId === id)?.allergens ?? [];
  return (
    <div className="mt-3">
      <p className="text-xs font-semibold text-navy">
        {dishes.length} plat{dishes.length > 1 ? "s" : ""} dans l&apos;offre
      </p>
      <ul className="mt-1 space-y-1">
        {dishes.map((dish) => {
          const conflict = conflictOf(dish.id);
          return (
            <li key={dish.id} className="text-xs leading-relaxed text-ink-mid">
              <span className="font-semibold text-navy">{dish.name}</span>
              {dish.menu && <span className="text-ink-soft"> · menu « {dish.menu.title} »</span>}
              {dish.express && (
                <>
                  {" "}
                  <Badge tone="warning">Plat express</Badge>
                </>
              )}
              {dish.allergens.length > 0 && (
                <span className="text-ink-soft"> · {dish.allergens.map(label).join(", ")}</span>
              )}
              {!dish.allergensVerified && <span className="text-ink-soft"> · non vérifiés</span>}
              {conflict.length > 0 && (
                <span className="font-semibold text-danger">
                  {" "}
                  · allergie du client : {conflict.map(label).join(", ")}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {offer.allergy?.check === "unverified" && (
        <p className="mt-2 rounded-md bg-warning-soft px-2.5 py-2 text-xs leading-relaxed text-ink-mid">
          <strong className="text-navy">À vérifier ensemble.</strong>{" "}
          {offer.allergy.reasons.includes("ALLERGEN_CONFLICT")
            ? "Un plat touche une allergie déclarée. "
            : ""}
          {offer.allergy.reasons.includes("ALLERGENS_UNVERIFIED")
            ? "Des allergènes ne sont pas vérifiés (plat express ou recette à confirmer). "
            : ""}
          Rien n&apos;est bloqué : le client et le batch cooker sont invités à en parler.
        </p>
      )}
    </div>
  );
}

/** Les offres qui n'ont pas abouti, de la plus récente à la plus ancienne. */
export function PastOffers({ offers }: { offers: QuoteOffer[] }) {
  if (offers.length === 0) return null;
  return (
    <div className="border-t border-[rgba(0,35,75,0.08)] pt-3">
      <p className="text-xs font-semibold text-ink-soft">
        {offers.length > 1 ? "Offres précédentes" : "Offre précédente"}
      </p>
      <ul className="mt-1.5 space-y-1.5">
        {offers.map((o) => (
          <li key={o.id} className="text-xs leading-relaxed text-ink-mid">
            <span className="font-mono font-medium text-navy tabular-nums">
              {centsToEuros(o.clientPriceCents)}
            </span>{" "}
            · {offerStatusLabel[o.status]} · {dateCourte(o.createdAt)}
            {o.declineReason && <span className="block italic">« {o.declineReason} »</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Ligne({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt>{label}</dt>
      <dd className="text-right font-semibold text-ink">{children}</dd>
    </div>
  );
}
