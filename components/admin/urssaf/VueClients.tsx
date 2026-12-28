"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import FilterSelect from "@/components/ui/FilterSelect";
import SearchField from "@/components/ui/SearchField";
import { useToast } from "@/components/ui/Toaster";
import UrssafDossierDrawer from "@/components/money/UrssafDossierDrawer";
import { adminErrorMessage } from "@/lib/api/errors";
import { useOpenSupportConversation } from "@/lib/api/messaging";
import {
  useRelancerClient,
  useRelireClient,
  useUrssafClients,
  type EtatClient,
  type UrssafClient,
} from "@/lib/api/urssaf";
import CorrectionFormulaire from "./CorrectionFormulaire";
import InscrireClient from "./InscrireClient";
import LigneClient, { type Geste } from "./LigneClient";
import Pager from "./Pager";
import Tableau from "./Tableau";
import { ETAT_CLIENT } from "./outils";

type Filtre = EtatClient | "all";

/** Où en est chaque client avec l'URSSAF, et le bouton qui le fait avancer. */
export default function VueClients({ voirJournal }: { voirJournal: (q: string) => void }) {
  const [etat, setEtat] = useState<Filtre>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [ouvert, setOuvert] = useState<{ quoi: Geste; client: UrssafClient } | null>(null);
  const router = useRouter();
  const toast = useToast();
  const relancer = useRelancerClient();
  const relire = useRelireClient();
  const ecrire = useOpenSupportConversation();
  const fermer = () => setOuvert(null);
  const pour = (quoi: Geste) => (ouvert?.quoi === quoi ? ouvert.client : null);
  const clients = useUrssafClients({
    state: etat === "all" ? undefined : etat,
    q: q.trim() || undefined,
    page,
  });
  const n = clients.data?.counts;
  const items = clients.data?.items ?? [];

  const relance = (c: UrssafClient) =>
    relancer.mutate(c.userId, {
      onSuccess: ({ emailed }) =>
        toast.success(
          `${c.name ?? "Le client"} est relancé`,
          emailed ? "Par e-mail et par notification." : "Par notification : l'e-mail n'est pas parti.",
        ),
      onError: (e) => toast.error("Relance non envoyée", adminErrorMessage(e)),
    });

  const faire = (geste: Geste, c: UrssafClient) => {
    if (geste === "relancer") relance(c);
    else if (geste === "relire")
      relire.mutate(c.userId, {
        onSuccess: ({ state }) =>
          toast.success("Statut relu", `${c.name ?? "Client"} : ${ETAT_CLIENT[state].label}.`),
        onError: (e) => toast.error("Relecture impossible", adminErrorMessage(e)),
      });
    else if (geste === "ecrire")
      ecrire.mutate(c.userId, {
        onSuccess: (conversation) => router.push(`/messagerie?c=${conversation.id}`),
        onError: (e) => toast.error("Conversation non ouverte", adminErrorMessage(e)),
      });
    else if (geste === "appels") voirJournal(c.name ?? "");
    else setOuvert({ quoi: geste, client: c });
  };
  const occupe = (id: string) =>
    [relancer, relire, ecrire].some((m) => m.isPending && m.variables === id);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterSelect<Filtre>
          label="Filtrer les clients par état"
          className="w-64"
          value={etat}
          onChange={(v) => {
            setEtat(v);
            setPage(1);
          }}
          options={[
            { id: "all", label: "Tous les états", count: n?.all },
            ...(Object.keys(ETAT_CLIENT) as EtatClient[]).map((id) => ({
              id,
              label: ETAT_CLIENT[id].label,
              count: n?.[id],
            })),
          ]}
        />
        <SearchField
          className="w-64"
          label="Chercher un client"
          placeholder="Nom du client"
          value={q}
          onChange={(v) => {
            setQ(v);
            setPage(1);
          }}
        />
      </div>

      <Tableau
        colonnes={["Client", "Statut URSSAF", "Formulaire", "Dernier appel", "Action"]}
        query={clients}
        vide={items.length === 0}
      >
        {items.map((c) => (
          <LigneClient key={c.userId} c={c} occupe={occupe(c.userId)} faire={faire} />
        ))}
      </Tableau>
      {clients.data && (
        <Pager page={page} pageSize={clients.data.pageSize} total={clients.data.total} onPage={setPage} />
      )}

      <InscrireClient
        client={pour("inscrire")}
        onClose={() => setOuvert((o) => (o?.quoi === "inscrire" ? null : o))}
        onCorriger={(client) => setOuvert({ quoi: "corriger", client })}
        onRelancer={relance}
      />
      <CorrectionFormulaire client={pour("corriger")} onClose={fermer} />
      <UrssafDossierDrawer
        linkId={null}
        clientId={pour("formulaire")?.userId ?? null}
        clientName={pour("formulaire")?.name ?? undefined}
        onClose={fermer}
      />
    </div>
  );
}
