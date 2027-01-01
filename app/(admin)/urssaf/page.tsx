"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { Tabs } from "@/components/uistacks/tabs";
import Apercu from "@/components/admin/urssaf/Apercu";
import VueClients from "@/components/admin/urssaf/VueClients";
import VueDemandes from "@/components/admin/urssaf/VueDemandes";
import VueJournal from "@/components/admin/urssaf/VueJournal";

/* ─────────────────────────────────────────────────────────────────────────────
   Suivi URSSAF, pour suivre et déboguer.

   Trois vues : les clients (inscription 010, autorisation 020), les demandes
   de paiement (050, 070) et le journal de chaque appel. Les actions sur un client
   sont dans sa ligne ; les corrections restent dans Transactions › Avance immédiate.
   ───────────────────────────────────────────────────────────────────────────── */

type Vue = "clients" | "demandes" | "journal";
const VUES: readonly Vue[] = ["clients", "demandes", "journal"];

export default function UrssafPage() {
  // `useSearchParams` impose une frontière Suspense au rendu statique.
  return (
    <Suspense
      fallback={
        <SkeletonGroup className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-64 w-full" />
        </SkeletonGroup>
      }
    >
      <Urssaf />
    </Suspense>
  );
}

function Urssaf() {
  const router = useRouter();
  const params = useSearchParams();
  const demandee = params.get("vue") as Vue | null;
  const vue: Vue = demandee && VUES.includes(demandee) ? demandee : "clients";
  // Une recherche portée d'une autre vue vers le journal ; la clé remet ses filtres à zéro.
  const [recherche, setRecherche] = useState({ q: params.get("q") ?? "", n: 0 });

  const allerA = (next: Vue) =>
    router.replace(`/urssaf?vue=${next}`, { scroll: false });
  const voirJournal = (q: string) => {
    setRecherche((r) => ({ q, n: r.n + 1 }));
    allerA("journal");
  };

  return (
    <div className="space-y-6">
      <Apercu />
      <Tabs
        variant="pill"
        size="sm"
        label="Vues du suivi URSSAF"
        value={vue}
        onValueChange={(v) => {
          setRecherche((r) => ({ q: "", n: r.n + 1 }));
          allerA(v as Vue);
        }}
        items={[
          { value: "clients", label: "Clients" },
          { value: "demandes", label: "Demandes de paiement" },
          { value: "journal", label: "Journal des appels" },
        ]}
      />
      {vue === "clients" && <VueClients voirJournal={voirJournal} />}
      {vue === "demandes" && <VueDemandes voirJournal={voirJournal} />}
      {vue === "journal" && <VueJournal key={recherche.n} recherche={recherche.q} />}
    </div>
  );
}
