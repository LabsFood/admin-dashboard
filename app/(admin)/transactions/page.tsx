"use client";

import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import FilterTabs from "@/components/ui/FilterTabs";
import VoletVersements from "@/components/money/VoletVersements";
import { usePayoutsSummary } from "@/lib/api/payouts";
import { VoletCesu } from "@/components/money/transactions/VoletCesu";
import { VoletCommissions } from "@/components/money/transactions/VoletCommissions";
import { VoletFacturesClients } from "@/components/money/transactions/VoletFacturesClients";
import { VoletUrssaf } from "@/components/money/transactions/VoletUrssaf";
import { VoletCourses } from "@/components/money/transactions/VoletCourses";
import { VoletAttestations } from "@/components/money/transactions/VoletAttestations";

/* ─────────────────────────────────────────────────────────────────────────────
   L'argent de la plateforme.

   Cet écran affichait seize mouvements écrits en dur. Il lit maintenant les
   douze routes qui existaient depuis le début et que rien n'appelait — ce qui
   veut dire, entre autres, qu'aucune commission n'avait jamais été facturée.

   Cinq circuits, cinq volets, parce qu'ils ne se comparent pas : le CESU
   est un argent que la plateforme ne voit jamais, la commission est une
   créance qu'elle prélève, la facture client est un document que le batch
   cooker émet par la plateforme, l'avance immédiate est une avance qu'un tiers
   consent, et l'attestation fiscale n'est pas un mouvement du tout.
   ───────────────────────────────────────────────────────────────────────────── */

type Volet =
  | "cesu"
  | "versements"
  | "factures"
  | "urssaf"
  | "courses"
  | "attestations"
  | "commissions";

const VOLETS: readonly Volet[] = [
  "cesu",
  "versements",
  "factures",
  "urssaf",
  "courses",
  "attestations",
  "commissions",
];

export default function TransactionsPage() {
  // `useSearchParams` impose une frontière Suspense au rendu statique.
  return (
    <Suspense fallback={<SkeletonGroup className="space-y-3"><Skeleton className="h-10 w-full max-w-2xl" /><Skeleton className="h-64 w-full" /></SkeletonGroup>}>
      <Transactions />
    </Suspense>
  );
}

function Transactions() {
  const router = useRouter();
  const params = useSearchParams();
  /** `?volet=versements&chef=<id>` : ce que la cloche ouvre directement. */
  const demande = params.get("volet") as Volet | null;
  // L'URL porte le volet : la cloche peut l'ouvrir, page déjà affichée ou non.
  const volet: Volet = demande && VOLETS.includes(demande) ? demande : "cesu";
  const chefId = params.get("chef");
  const resume = usePayoutsSummary();
  const aVerser = resume.data?.payableChefs;

  const allerA = (next: Volet, chef: string | null = null) => {
    const q = new URLSearchParams({ volet: next });
    if (chef) q.set("chef", chef);
    router.replace(`/transactions?${q.toString()}`, { scroll: false });
  };

  return (
    <div className="space-y-6">
      <FilterTabs<Volet>
        value={volet}
        onChange={(v) => allerA(v)}
        options={[
          { id: "cesu", label: "CESU" },
          {
            id: "versements",
            label: "Versements aux batch cookers",
            count: aVerser ? aVerser : undefined,
          },
          { id: "factures", label: "Factures clients" },
          { id: "urssaf", label: "Avance immédiate" },
          { id: "courses", label: "Courses" },
          { id: "attestations", label: "Attestations fiscales" },
          { id: "commissions", label: "Commissions (carte et ancien circuit)" },
        ]}
      />

      {volet === "cesu" && <VoletCesu />}
      {volet === "versements" && (
        <VoletVersements chefId={chefId} onChefChange={(id) => allerA("versements", id)} />
      )}
      {volet === "commissions" && <VoletCommissions />}
      {volet === "factures" && <VoletFacturesClients />}
      {volet === "urssaf" && <VoletUrssaf />}
      {volet === "courses" && <VoletCourses />}
      {volet === "attestations" && <VoletAttestations />}
    </div>
  );
}
