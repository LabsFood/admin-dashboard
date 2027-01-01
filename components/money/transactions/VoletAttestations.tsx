"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ScrollText } from "lucide-react";
import { PAYMENT_METHOD, centimes, useAttestations } from "@/lib/api/money";
import { Corps, Entete } from "./Cadre";
import { anneeParis } from "@/lib/time";

/* ── Attestations fiscales ─────────────────────────────────────────────────── */

export function VoletAttestations() {
  const [annee, setAnnee] = useState(() => anneeParis() - 1);
  const liste = useAttestations(annee);
  const [ouvert, setOuvert] = useState<string | null>(null);

  const clients = liste.data ?? [];
  const annees = [0, 1, 2].map((n) => anneeParis() - n);

  return (
    <div className="space-y-5">
      <Entete
        Icon={ScrollText}
        titre="Attestations fiscales"
        texte="Deux montants, et il ne faut pas les confondre : ce que le client pourrait déclarer, et la part que Lab's Food atteste réellement. Un batch cooker sans voie SAP déclarée n'ouvre aucun droit attesté."
      />

      <div className="flex flex-wrap items-center gap-2">
        {annees.map((a) => (
          <button
            key={a}
            onClick={() => setAnnee(a)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
              a === annee
                ? "bg-navy text-white"
                : "bg-cream-soft text-navy hover:bg-cream-deep"
            }`}
          >
            {a}
          </button>
        ))}
      </div>

      <Corps
        query={liste}
        vide={{
          Icon: ScrollText,
          title: `Aucune attestation pour ${annee}`,
          text: "Les clients ayant réglé une prestation dans l'année apparaîtront ici.",
        }}
      >
        <ul className="space-y-3">
          {clients.map((c) => {
            const deplie = ouvert === c.clientId;
            const ecart = c.eligibleAmountCents - c.platformAttestedAmountCents;
            return (
              <li key={c.clientId} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-semibold text-navy">
                      {c.clientName ?? c.clientEmail}
                    </p>
                    <p className="text-xs text-ink-soft tabular-nums">
                      {c.clientEmail} · {c.paymentsCount} paiement
                      {c.paymentsCount > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-display text-lg font-bold text-navy tabular-nums">
                      {centimes(c.platformAttestedAmountCents)}
                    </p>
                    <p className="text-xs text-ink-soft">
                      attestés par Lab’s Food
                      {c.issuer?.sapDeclarationNumber && (
                        <span className="tabular-nums">
                          {" "}· {c.issuer.sapDeclarationNumber}
                        </span>
                      )}
                    </p>
                    {ecart > 0 && (
                      <p className="mt-0.5 text-xs text-[#8A6212] tabular-nums">
                        {centimes(ecart)} éligibles non attestés
                      </p>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setOuvert(deplie ? null : c.clientId)}
                  className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-ink-mid hover:text-navy"
                >
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${deplie ? "rotate-180" : ""}`}
                  />
                  {c.providers.length} batch cooker
                  {c.providers.length > 1 ? "s" : ""}
                </button>

                {deplie && (
                  <ul className="mt-2 space-y-2 border-t border-[rgba(31,42,55,0.06)] pt-3">
                    {c.providers.map((p) => (
                      <li key={p.chefProfileId} className="text-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Link
                            href={`/batchcookers/${p.chefProfileId}`}
                            className="font-semibold text-navy hover:text-terra-ink"
                          >
                            {p.chefDisplayName}
                          </Link>
                          <span className="text-ink-mid tabular-nums">
                            {centimes(p.platformAttestedAmountCents)}
                            {p.eligibleAmountCents !== p.platformAttestedAmountCents && (
                              <span className="text-ink-soft tabular-nums">
                                {" "}
                                / {centimes(p.eligibleAmountCents)} éligibles
                              </span>
                            )}
                          </span>
                        </div>
                        <p className="text-xs text-ink-soft">
                          {p.paymentsCount} paiement{p.paymentsCount > 1 ? "s" : ""}
                          {p.paymentMethods.length > 0 &&
                            ` · ${p.paymentMethods.map((m) => PAYMENT_METHOD[m] ?? m).join(", ")}`}
                        </p>
                        {p.notes.map((n, i) => (
                          <p key={i} className="mt-0.5 text-xs text-[#8A6212]">
                            {n}
                          </p>
                        ))}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </Corps>
    </div>
  );
}
