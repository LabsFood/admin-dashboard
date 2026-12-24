"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toaster";
import { Button } from "@/components/uistacks/button";
import { useGiftCards, useRefundGiftCard, type GiftCard } from "@/lib/api/codes";
import { adminErrorMessage } from "@/lib/api/errors";
import EmettreCarte from "./EmettreCarte";
import { ETAT_CARTE, euros, jourLong, pourcent } from "./outils";
import { Bloc, Code, Deux, Liste, Statut } from "./pieces";

export default function CartesCadeaux() {
  const [page, setPage] = useState(1);
  const cartes = useGiftCards(page);
  const [emission, setEmission] = useState(false);
  const [aRembourser, setARembourser] = useState<GiftCard | null>(null);

  const colonnes = useMemo<ColumnDef<GiftCard>[]>(
    () => [
      { header: "Carte", cell: ({ row: { original: c } }) => <Code>•••• {c.last4}</Code> },
      {
        header: "Achetée par",
        cell: ({ row: { original: c } }) => (c.issuedByTeam ? "Lab’s Food" : (c.buyerName ?? "—")),
      },
      { header: "Pour", cell: ({ row: { original: c } }) => c.recipientName },
      {
        header: "Montant TTC",
        cell: ({ row: { original: c } }) => (
          <Deux
            haut={euros(c.amountCents)}
            bas={
              // Offerte, elle n'est pas vendue : ni HT ni TVA à montrer.
              c.issuedByTeam ? "offerte, sans TVA" : `${euros(c.amountHtCents)} HT, TVA ${pourcent(c.vatRateBps)}`
            }
          />
        ),
      },
      { header: "Solde", cell: ({ row: { original: c } }) => <Deux haut={euros(c.balanceCents)} /> },
      {
        header: "Valable jusqu’au",
        cell: ({ row: { original: c } }) => (c.expiresAt ? jourLong(c.expiresAt) : "—"),
      },
      { header: "Statut", cell: ({ row: { original: c } }) => <Statut {...ETAT_CARTE[c.state]} /> },
      {
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row: { original: c } }) =>
          c.refundable && (
            <span className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                aria-label={`Rembourser la carte ${c.last4}`}
                onClick={() => setARembourser(c)}
              >
                Rembourser
              </Button>
            </span>
          ),
      },
    ],
    [],
  );

  return (
    <>
      <Bloc
        titre="Cartes cadeaux"
        aide="Le code complet n’est jamais affiché : seuls ses 4 derniers caractères le sont."
        action={
          <Button size="sm" leadingIcon={<Plus />} onClick={() => setEmission(true)}>
            Émettre une carte
          </Button>
        }
      >
        <Liste
          requete={cartes}
          colonnes={colonnes}
          page={page}
          onPage={setPage}
          nom="cartes cadeaux"
          vide="Aucune carte cadeau pour l’instant."
        />
      </Bloc>
      {emission && <EmettreCarte onClose={() => setEmission(false)} />}
      {aRembourser && <Rembourser carte={aRembourser} onClose={() => setARembourser(null)} />}
    </>
  );
}

function Rembourser({ carte, onClose }: { carte: GiftCard; onClose: () => void }) {
  const toast = useToast();
  const rembourser = useRefundGiftCard();
  return (
    <ConfirmDialog
      open
      tone="danger"
      onClose={onClose}
      title={`Rembourser la carte •••• ${carte.last4} ?`}
      points={[
        `${euros(carte.amountCents)} TTC retournent sur la carte bancaire de ${carte.buyerName ?? "l’acheteur"}.`,
        "La carte cadeau ne marche plus, tout de suite.",
        "Ce remboursement ne s’annule pas.",
      ]}
      confirmLabel="Rembourser"
      pending={rembourser.isPending}
      error={rembourser.error && adminErrorMessage(rembourser.error)}
      onConfirm={() =>
        rembourser.mutate(carte.id, {
          onSuccess: () => {
            toast.success(`Carte •••• ${carte.last4} remboursée`);
            onClose();
          },
        })
      }
    />
  );
}
