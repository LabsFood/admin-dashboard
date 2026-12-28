"use client";

import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Tabs } from "@/components/uistacks/tabs";
import VoletVersements from "@/components/money/VoletVersements";
import { usePayoutsSummary } from "@/lib/api/payouts";
import { usePaymentIncidents } from "@/lib/api/payment-incidents";
import { useSubscriptionInvoices } from "@/lib/api/subscription-invoices";
import { VoletCesu } from "@/components/money/transactions/VoletCesu";
import { VoletCommissions } from "@/components/money/transactions/VoletCommissions";
import { VoletFacturesBatchCookers } from "@/components/money/transactions/VoletFacturesBatchCookers";
import { VoletFacturesClients } from "@/components/money/transactions/VoletFacturesClients";
import { VoletUrssaf } from "@/components/money/transactions/VoletUrssaf";
import { VoletRemboursements } from "@/components/money/transactions/VoletRemboursements";
import { VoletCourses } from "@/components/money/transactions/VoletCourses";
import { VoletAttestations } from "@/components/money/transactions/VoletAttestations";

/* ─────────────────────────────────────────────────────────────────────────────
   L'argent de la plateforme.

   Cet écran affichait seize mouvements écrits en dur. Il lit maintenant les
   douze routes qui existaient depuis le début et que rien n'appelait — ce qui
   veut dire, entre autres, qu'aucune commission n'avait jamais été facturée.

   Un volet par circuit, parce qu'ils ne se comparent pas : le CESU
   est un argent que la plateforme ne voit jamais, la commission est une
   créance qu'elle prélève, la facture client est un document que le batch
   cooker émet par la plateforme, l'avance immédiate est une avance qu'un tiers
   consent, et l'attestation fiscale n'est pas un mouvement du tout.
   ───────────────────────────────────────────────────────────────────────────── */

type Volet =
  | "cesu"
  | "versements"
  | "remboursements"
  | "factures"
  | "factures-batch-cookers"
  | "urssaf"
  | "courses"
  | "attestations"
  | "commissions";

const VOLETS: readonly Volet[] = [
  "cesu",
  "versements",
  "remboursements",
  "factures",
  "factures-batch-cookers",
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
  const aRegulariser = usePaymentIncidents("open").data?.openCount;
  const aTeleverser = useSubscriptionInvoices().data?.missing;

  const allerA = (next: Volet, chef: string | null = null) => {
    const q = new URLSearchParams({ volet: next });
    if (chef) q.set("chef", chef);
    router.replace(`/transactions?${q.toString()}`, { scroll: false });
  };

  return (
    <div className="space-y-6">
      <Tabs
        variant="pill"
        size="md"
        className="[&_[role=tab]]:h-9 [&_[role=tab]]:px-3.5"
        label="Circuits de paiement"
        value={volet}
        onValueChange={(v) => allerA(v as Volet)}
        items={[
          { value: "cesu", label: "CESU" },
          { value: "versements", label: "Versements", count: aVerser || undefined },
          { value: "remboursements", label: "Remboursements", count: aRegulariser || undefined },
          { value: "factures", label: "Factures clients" },
          {
            value: "factures-batch-cookers",
            label: "Factures batch cookers",
            count: aTeleverser || undefined,
          },
          { value: "urssaf", label: "Avance immédiate" },
          { value: "courses", label: "Courses" },
          { value: "attestations", label: "Attestations" },
          { value: "commissions", label: "Commissions" },
        ]}
      />

      {volet === "cesu" && <VoletCesu />}
      {volet === "versements" && (
        <VoletVersements chefId={chefId} onChefChange={(id) => allerA("versements", id)} />
      )}
      {volet === "remboursements" && <VoletRemboursements />}
      {volet === "commissions" && <VoletCommissions />}
      {volet === "factures" && <VoletFacturesClients />}
      {volet === "factures-batch-cookers" && <VoletFacturesBatchCookers />}
      {volet === "urssaf" && <VoletUrssaf />}
      {volet === "courses" && <VoletCourses />}
      {volet === "attestations" && <VoletAttestations />}
    </div>
  );
}
