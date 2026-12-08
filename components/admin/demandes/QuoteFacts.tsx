"use client";

import { shownEmail } from "@/lib/utils";
import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import Badge from "@/components/ui/Badge";
import { useAllergens } from "@/lib/api/referentials";
import {
  centsToEuros,
  quoteStatusLabel,
  quoteStatusTone,
  type Quote,
} from "@/lib/api/quotes";
import { dateCourte, heuresCreneau, jourCourt, momentCourt } from "./triage";

/**
 * Ce que le client a demandé, dans l'ordre où on le lit : qui, quand, où,
 * combien, puis ses mots. Les cinq faits ont chacun leur colonne pour qu'on
 * compare deux demandes d'un coup d'œil en descendant la liste.
 */
export default function QuoteFacts({ quote: q }: { quote: Quote }) {
  const allergens = useAllergens().data ?? [];
  const libelle = (code: string) => allergens.find((a) => a.code === code)?.label ?? code;

  const client = q.client?.name || shownEmail(q.client?.email) || "Client inconnu";
  const contact = [q.client?.name ? shownEmail(q.client?.email) : null, q.client?.phone].filter(Boolean);
  const ville = [q.address?.city, q.address?.postalCode].filter(Boolean).join(" ");
  const gouts = [q.cuisine, ...(q.diet ?? [])].filter(Boolean);
  const allergies = q.allergies ?? [];

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
        <p className="font-mono text-xs font-medium text-ink-soft">
          {q.reference}
          {q.createdAt && <> · reçue le {dateCourte(q.createdAt)}</>}
        </p>
        <Badge tone={quoteStatusTone[q.status]} dot>
          {quoteStatusLabel[q.status]}
        </Badge>
      </div>

      <h3 className="mt-2.5 font-display text-[21px] font-bold leading-snug text-navy">{q.title}</h3>
      <p className="mt-1 text-[13px] leading-relaxed text-ink-mid">
        <span className="font-semibold text-ink">{client}</span>
        {contact.map((c) => (
          <span key={c} className="tabular-nums">
            {" "}
            · {c}
          </span>
        ))}
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3.5 border-t border-[rgba(0,35,75,0.08)] pt-3.5 sm:grid-cols-[1.5fr_1.3fr_0.8fr_0.7fr_0.8fr]">
        <Fait label="Quand">
          {q.desiredDate ? (
            <>
              {jourCourt(q.desiredDate)}
              {q.timeSlot && `, ${momentCourt[q.timeSlot]}`}
              {q.timeSlot && <Sous>{heuresCreneau[q.timeSlot]}</Sous>}
            </>
          ) : (
            <Vide>À convenir</Vide>
          )}
        </Fait>
        <Fait label="Où">
          {ville || q.address?.line ? (
            <>
              {ville || q.address.line}
              {ville && q.address?.line && <Sous>{q.address.line}</Sous>}
            </>
          ) : (
            <Vide>Non précisé</Vide>
          )}
        </Fait>
        <Fait label="Convives">
          <span className="tabular-nums">{q.persons}</span>
        </Fait>
        <Fait label="Plats">
          <span className="tabular-nums">{q.mealsCount}</span>
        </Fait>
        <Fait label="Budget">
          {q.budgetCents != null ? (
            <span className="font-mono font-medium tabular-nums">{centsToEuros(q.budgetCents)}</span>
          ) : (
            <Vide>Non précisé</Vide>
          )}
        </Fait>
      </dl>

      {(gouts.length > 0 || allergies.length > 0) && (
        <p className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] font-medium leading-snug text-ink-mid">
          {gouts.length > 0 && <span>{gouts.join(" · ")}</span>}
          {allergies.length > 0 && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-danger">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
              Allergie{allergies.length > 1 ? "s" : ""} : {allergies.map(libelle).join(", ")}
            </span>
          )}
        </p>
      )}

      {q.brief && (
        <div className="mt-3.5 rounded-lg bg-cream-soft px-3.5 py-3">
          <p className="text-xs font-semibold text-ink-soft">Le mot du client</p>
          <p className="mt-1 max-w-[68ch] whitespace-pre-line text-sm leading-relaxed text-ink-mid">
            {q.brief}
          </p>
        </div>
      )}
    </div>
  );
}

function Fait({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">{label}</dt>
      <dd className="mt-1 text-sm font-semibold leading-snug text-ink">{children}</dd>
    </div>
  );
}

function Sous({ children }: { children: ReactNode }) {
  return <span className="mt-0.5 block text-xs font-normal text-ink-soft">{children}</span>;
}

function Vide({ children }: { children: ReactNode }) {
  return <span className="font-normal text-ink-soft">{children}</span>;
}
