"use client";

import { useState } from "react";
import { Gift, Repeat, Tag, Users } from "lucide-react";
import { Interrupteur } from "@/components/admin/reglages/pieces";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toaster";
import { Button } from "@/components/uistacks/button";
import { useCodesOnline, useSaveCodesOnline, type CodesOnline } from "@/lib/api/codes";
import { adminErrorMessage } from "@/lib/api/errors";
import { useSeriesSetting, useSetSeriesSetting } from "@/lib/api/series";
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

const SESSIONS = {
  id: "sessions",
  nom: "Sessions régulières",
  Icon: Repeat,
  allume: "Le client peut réserver « Régulièrement »",
  eteint: "Plus de nouvelle série. Celles en cours continuent",
  question: "Éteindre les sessions régulières ?",
  points: [
    "Aucun client ne peut commencer une nouvelle série.",
    "Les séries en cours continuent.",
    "Les délais réglés sont conservés.",
  ],
} as const;

type Sujet = (typeof SUJETS)[number] | typeof SESSIONS;

/** Ce que le site propose : un interrupteur par sujet (maquette validée le 30/12). */
export default function EnLigne() {
  return (
    <Bloc
      titre="En ligne sur le site"
      aide="Éteint, le sujet disparaît du site client et de l’espace batch cooker. Vous le rallumez quand vous voulez."
    >
      <Interrupteurs />
    </Bloc>
  );
}

/** Les interrupteurs seuls ; `sessions` ajoute les sessions régulières (page Réglages du site). */
export function Interrupteurs({ sessions = false }: { sessions?: boolean }) {
  const toast = useToast();
  const codes = useCodesOnline();
  const series = useSeriesSetting(sessions);
  const ecrireCodes = useSaveCodesOnline();
  const ecrireSeries = useSetSeriesSetting();
  const [aEteindre, setAEteindre] = useState<Sujet | null>(null);
  const sujets: readonly Sujet[] = sessions ? [SESSIONS, ...SUJETS] : SUJETS;
  const pret = codes.data && (!sessions || series.data);
  const illisible = [codes, ...(sessions ? [series] : [])].find((q) => q.isLoadingError);
  const enCours = ecrireCodes.isPending || ecrireSeries.isPending;
  const erreur = ecrireCodes.error ?? ecrireSeries.error;

  const allumeDe = (sujet: Sujet) =>
    (sujet.id === "sessions" ? series.data?.enabled : codes.data?.[sujet.id]) ?? false;

  function changer(sujet: Sujet, allume: boolean) {
    const suite = {
      onSuccess: () => {
        toast.success(`${sujet.nom} : ${allume ? "allumé" : "éteint"}`, "Le site suit en quelques minutes.");
        setAEteindre(null);
      },
      // En éteignant, le dialogue resté ouvert dit l'erreur.
      onError: (e: unknown) => {
        if (allume) toast.error("Réglage non enregistré", adminErrorMessage(e));
      },
    };
    if (sujet.id === "sessions") {
      if (!series.data) return;
      const { horizonWeeks, confirmDays, remindDays, releaseDays } = series.data;
      ecrireSeries.mutate({ enabled: allume, horizonWeeks, confirmDays, remindDays, releaseDays }, suite);
    } else if (codes.data) {
      ecrireCodes.mutate({ ...codes.data, [sujet.id]: allume }, suite);
    }
  }

  if (!pret) {
    return (
      <div className="px-5 pb-5">
        {illisible ? (
          <div role="alert" className="space-y-3">
            <p className="text-[13px] text-danger">{adminErrorMessage(illisible.error)}</p>
            <Button variant="outline" size="sm" onClick={() => illisible.refetch()}>
              Réessayer
            </Button>
          </div>
        ) : (
          <Skeleton className={cn("w-full", sessions ? "h-32" : "h-14")} />
        )}
      </div>
    );
  }

  return (
    <>
      <ul
        className={cn(
          "grid gap-px border-t border-[rgba(0,35,75,0.07)] bg-[rgba(0,35,75,0.07)]",
          sessions ? "md:grid-cols-2" : "lg:grid-cols-3",
        )}
      >
        {sujets.map((sujet) => {
          const { id, nom, Icon } = sujet;
          const allume = allumeDe(sujet);
          return (
            <li key={id} className="flex items-center gap-3 bg-paper px-5 py-4">
              <Icon
                className={cn("h-5 w-5 shrink-0", allume ? "text-terra-deep" : "text-ink-soft")}
                aria-hidden
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-navy">{nom}</span>
                <span className="block text-xs text-ink-mid">{allume ? sujet.allume : sujet.eteint}</span>
              </span>
              <Interrupteur
                on={allume}
                label={nom}
                disabled={enCours}
                onChange={(oui) => {
                  ecrireCodes.reset();
                  ecrireSeries.reset();
                  if (oui) changer(sujet, true);
                  else setAEteindre(sujet);
                }}
              />
            </li>
          );
        })}
      </ul>
      {aEteindre && (
        <ConfirmDialog
          open
          tone="danger"
          onClose={() => setAEteindre(null)}
          title={aEteindre.question}
          points={[...aEteindre.points]}
          confirmLabel="Éteindre"
          pending={enCours}
          error={erreur && adminErrorMessage(erreur)}
          onConfirm={() => changer(aEteindre, false)}
        />
      )}
    </>
  );
}
