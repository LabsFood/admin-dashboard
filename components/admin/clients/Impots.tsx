"use client";

import { useState, type ReactNode } from "react";
import UrssafDossierDrawer from "@/components/money/UrssafDossierDrawer";
import Badge from "@/components/ui/Badge";
import InfoPopover from "@/components/ui/InfoPopover";
import { Skeleton } from "@/components/ui/Skeleton";
import { ETAT_CLIENT, centimes } from "@/components/admin/urssaf/outils";
import type { ClientOverview } from "@/lib/api/client-overview";
import { useAttestation } from "@/lib/api/money";
import { TAX_CREDIT_BPS } from "@/lib/api/quotes";
import { Carte } from "./Carte";
import { dateComplete } from "./Identite";
import { anneeParis } from "@/lib/time";

/** Compte URSSAF et crédit d'impôt. Le dossier ne s'ouvre qu'au clic : sa lecture est tracée. */
export default function Impots({
  userId,
  nom,
  urssaf,
}: {
  userId: string;
  nom: string;
  urssaf: ClientOverview["urssaf"];
}) {
  const [ouvert, setOuvert] = useState(false);
  const annee = anneeParis();
  const attestation = useAttestation(userId, annee);
  const etat = urssaf.state === "none" ? null : ETAT_CLIENT[urssaf.state];

  return (
    <Carte titre="Avance immédiate et impôts">
      <dl className="mt-2 divide-y divide-[rgba(0,35,75,0.07)]">
        <Fait label="Compte URSSAF">
          {etat ? <Badge tone={etat.tone} dot>{etat.label}</Badge> : "Pas de demande"}
        </Fait>
        {urssaf.registeredAt && (
          <Fait label="Inscrit le">{dateComplete(urssaf.registeredAt)}</Fait>
        )}
        <Fait
          label={
            <>
              Crédit d’impôt {annee}{" "}
              <InfoPopover label="Comment est calculé ce crédit d’impôt ?">
                La moitié de ce que ce client a payé cette année et qui y ouvre droit.
              </InfoPopover>
            </>
          }
        >
          {attestation.isPending ? (
            <Skeleton className="h-4 w-16" />
          ) : attestation.data ? (
            centimes(
              Math.round((attestation.data.eligibleAmountCents * TAX_CREDIT_BPS) / 10_000),
            )
          ) : (
            "Non disponible"
          )}
        </Fait>
      </dl>
      {etat && (
        <button
          type="button"
          onClick={() => setOuvert(true)}
          className="btn btn-outline mt-3 min-h-10 w-full"
        >
          Ouvrir le dossier URSSAF
        </button>
      )}
      <UrssafDossierDrawer
        linkId={null}
        clientId={ouvert ? userId : null}
        clientName={nom}
        onClose={() => setOuvert(false)}
      />
    </Carte>
  );
}

function Fait({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 text-[13px]">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="text-right font-semibold tabular-nums text-navy">{children}</dd>
    </div>
  );
}
