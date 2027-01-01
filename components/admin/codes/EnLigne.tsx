"use client";

import { useState } from "react";
import { Gift, Tag, Users } from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toaster";
import { Button } from "@/components/uistacks/button";
import { useCodesOnline, useSaveCodesOnline, type CodesOnline } from "@/lib/api/codes";
import { adminErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { Bloc } from "./pieces";

const SUJETS = [
  {
    id: "referral",
    nom: "Parrainage",
    Icon: Users,
    allume: "Clients et batch cookers partagent leur code",
    eteint: "Masqué. Les réductions gagnées restent valables",
    question: "Éteindre le parrainage ?",
    points: [
      "Les codes de parrainage ne marchent plus et disparaissent du site.",
      "Les réductions déjà gagnées restent utilisables.",
      "Les parrainages en cours vont à leur terme.",
    ],
  },
  {
    id: "promo",
    nom: "Codes promo",
    Icon: Tag,
    allume: "Acceptés à la réservation",
    eteint: "Refusés. Vos campagnes sont conservées",
    question: "Éteindre les codes promo ?",
    points: [
      "Aucun code promo n’est plus accepté, même saisi par l’équipe.",
      "Les réservations déjà faites gardent leur réduction.",
      "Vos campagnes sont conservées, avec leurs dates.",
    ],
  },
  {
    id: "giftCards",
    nom: "Vente de cartes cadeaux",
    Icon: Gift,
    allume: "Page d’achat ouverte",
    eteint: "Fermée. Les cartes vendues restent utilisables",
    question: "Arrêter la vente de cartes cadeaux ?",
    points: [
      "La page d’achat ferme et ses liens quittent le site.",
      "Les cartes déjà vendues restent utilisables jusqu’à leur date.",
      "Vous pouvez toujours émettre une carte depuis la console.",
    ],
  },
] as const satisfies readonly { id: keyof CodesOnline; [cle: string]: unknown }[];

type Sujet = (typeof SUJETS)[number];

/** Ce que le site propose : un interrupteur par sujet (maquette validée le 30/12). */
export default function EnLigne() {
  const toast = useToast();
  const reglage = useCodesOnline();
  const enregistrer = useSaveCodesOnline();
  const [aEteindre, setAEteindre] = useState<Sujet | null>(null);
  const etat = reglage.data;

  const changer = (sujet: Sujet, allume: boolean) =>
    etat &&
    enregistrer.mutate(
      { ...etat, [sujet.id]: allume },
      {
        onSuccess: () => {
          toast.success(`${sujet.nom} : ${allume ? "allumé" : "éteint"}`, "Le site suit en quelques minutes.");
          setAEteindre(null);
        },
        // En éteignant, le dialogue resté ouvert dit l'erreur.
        onError: (e) => allume && toast.error("Réglage non enregistré", adminErrorMessage(e)),
      },
    );

  return (
    <Bloc
      titre="En ligne sur le site"
      aide="Éteint, le sujet disparaît du site client et de l’espace batch cooker. Vous le rallumez quand vous voulez."
    >
      {!etat ? (
        <div className="px-5 pb-5">
          {reglage.isLoadingError ? (
            <div role="alert" className="space-y-3">
              <p className="text-[13px] text-danger">{adminErrorMessage(reglage.error)}</p>
              <Button variant="outline" size="sm" onClick={() => reglage.refetch()}>
                Réessayer
              </Button>
            </div>
          ) : (
            <Skeleton className="h-14 w-full" />
          )}
        </div>
      ) : (
        <ul className="grid divide-y divide-[rgba(0,35,75,0.07)] border-t border-[rgba(0,35,75,0.07)] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {SUJETS.map((sujet) => {
            const { id, nom, Icon } = sujet;
            const allume = etat[id];
            return (
              <li key={id} className="flex items-center gap-3 px-5 py-4">
                <Icon
                  className={cn("h-5 w-5 shrink-0", allume ? "text-terra-deep" : "text-ink-soft")}
                  aria-hidden
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-navy">{nom}</span>
                  <span className="block text-xs text-ink-mid">{allume ? sujet.allume : sujet.eteint}</span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={allume}
                  aria-label={nom}
                  disabled={enregistrer.isPending}
                  onClick={() => {
                    enregistrer.reset();
                    if (allume) setAEteindre(sujet);
                    else changer(sujet, true);
                  }}
                  className="flex h-10 shrink-0 items-center gap-2 rounded-md text-xs font-semibold text-navy focus-visible:outline-2 focus-visible:outline-terra disabled:opacity-60"
                >
                  {allume ? "Allumé" : "Éteint"}
                  <span
                    aria-hidden
                    className={cn(
                      "flex h-6 w-11 items-center rounded-full p-0.5",
                      allume ? "justify-end bg-navy" : "justify-start bg-[rgba(0,35,75,0.45)]",
                    )}
                  >
                    <span className="h-5 w-5 rounded-full bg-white shadow-sm" />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {aEteindre && (
        <ConfirmDialog
          open
          tone="danger"
          onClose={() => setAEteindre(null)}
          title={aEteindre.question}
          points={[...aEteindre.points]}
          confirmLabel="Éteindre"
          pending={enregistrer.isPending}
          error={enregistrer.error && adminErrorMessage(enregistrer.error)}
          onConfirm={() => changer(aEteindre, false)}
        />
      )}
    </Bloc>
  );
}
