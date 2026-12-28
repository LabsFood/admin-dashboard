"use client";

import { useId, useState, type FormEvent } from "react";
import Drawer from "@/components/ui/Drawer";
import { useToast } from "@/components/ui/Toaster";
import { AlertBanner } from "@/components/uistacks/alert-banner";
import { Button } from "@/components/uistacks/button";
import { Textarea } from "@/components/uistacks/textarea";
import { useIssueGiftCard } from "@/lib/api/codes";
import { adminErrorMessage } from "@/lib/api/errors";
import { aujourdhui, centiemes, jourLong } from "./outils";
import { Champ, Etiquette, Obligatoire } from "./pieces";

/** Une carte offerte par Lab’s Food : personne ne la paie, le code part par e-mail. */
export default function EmettreCarte({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const emettre = useIssueGiftCard();
  const formulaire = useId();
  const idMessage = useId();
  const [montant, setMontant] = useState("");
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [date, setDate] = useState("");
  const [envoye, setEnvoye] = useState(false);

  const amountCents = centiemes(montant);
  const auj = aujourdhui();
  const erreurs = {
    montant:
      (amountCents === null || amountCents < 3_000 || amountCents > 30_000) && "De 30 à 300 €.",
    nom: !nom.trim() && "Indiquez son prénom et son nom.",
    email: !/^\S+@\S+\.\S+$/.test(email.trim()) && "Vérifiez cette adresse.",
    date: !!date && date < auj && "Cette date est passée.",
  };
  const voir = (e: string | false) => (envoye ? e : false);

  const envoyer = (e: FormEvent) => {
    e.preventDefault();
    setEnvoye(true);
    if (Object.values(erreurs).some(Boolean) || emettre.isPending) return;
    emettre.mutate(
      {
        amountCents: amountCents!,
        recipientName: nom.trim(),
        recipientEmail: email.trim(),
        ...(message.trim() && { message: message.trim() }),
        ...(date && date > auj && { sendOn: date }),
      },
      {
        onSuccess: () => {
          toast.success(
            "Carte émise",
            date > auj ? `Elle part le ${jourLong(date)}.` : "Elle part par e-mail dans quelques minutes.",
          );
          onClose();
        },
      },
    );
  };

  return (
    <Drawer
      open
      onClose={onClose}
      eyebrow="Carte cadeau"
      title="Émettre une carte"
      footer={
        <div className="space-y-3">
          {emettre.error && (
            <p role="alert" className="text-[13px] text-danger">
              {adminErrorMessage(emettre.error)}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" form={formulaire} loading={emettre.isPending}>
              Émettre la carte
            </Button>
          </div>
        </div>
      }
    >
      <form id={formulaire} noValidate onSubmit={envoyer} className="space-y-4">
        <AlertBanner variant="info" title="Offerte par Lab’s Food">
          Personne ne la paie. Elle vaut 6 mois, en une ou plusieurs fois.
        </AlertBanner>
        <Obligatoire />
        <Champ
          label="Montant TTC"
          required
          inputMode="decimal"
          unite="€"
          value={montant}
          onChange={setMontant}
          aide="De 30 à 300 €."
          erreur={voir(erreurs.montant)}
        />
        <Champ
          label="Prénom et nom"
          required
          maxLength={120}
          autoComplete="off"
          value={nom}
          onChange={setNom}
          erreur={voir(erreurs.nom)}
        />
        <Champ
          label="E-mail"
          required
          type="email"
          autoComplete="off"
          value={email}
          onChange={setEmail}
          aide="Le code y est envoyé. Il n’apparaît jamais ici."
          erreur={voir(erreurs.email)}
        />
        <div>
          <Etiquette htmlFor={idMessage}>Petit mot</Etiquette>
          <Textarea
            id={idMessage}
            rows={3}
            maxLength={300}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>
        <Champ
          label="Envoyer le"
          type="date"
          min={auj}
          value={date}
          onChange={setDate}
          aide="Vide : tout de suite."
          erreur={voir(erreurs.date)}
        />
      </form>
    </Drawer>
  );
}
