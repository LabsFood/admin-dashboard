"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/Toaster";
import {
  useAisleSetting,
  useCesuFeeSetting,
  useRecipeProfileSetting,
  useReheatModeSetting,
  useSetAisles,
  useSetCesuFee,
  useSetRecipeProfiles,
  useSetReheatModes,
} from "@/lib/api/admin";
import {
  useFridgeAlert,
  useGroceriesSetting,
  useSetFridgeAlert,
  useSetGroceriesSetting,
} from "@/lib/api/bookings";
import { adminErrorMessage } from "@/lib/api/errors";
import { useSeriesSetting, useSetSeriesSetting } from "@/lib/api/series";
import { compterChangements, memeValeur, refus, type Brouillon, type Cle, type Reglages } from "./regles";

export interface Lecture {
  isPending: boolean;
  isLoadingError: boolean;
  error: unknown;
  refetch: () => unknown;
}

/**
 * Tous les réglages de la page et une seule saisie en cours, gardée d'un onglet à
 * l'autre. « Enregistrer » n'envoie que les groupes modifiés ; un groupe refusé reste
 * dans la saisie.
 */
export function useReglages() {
  const toast = useToast();
  const series = useSeriesSetting();
  const courses = useGroceriesSetting();
  const cesu = useCesuFeeSetting();
  const frais = useFridgeAlert();
  const modes = useReheatModeSetting();
  const rayons = useAisleSetting();
  const profils = useRecipeProfileSetting();
  const ecrire = {
    series: useSetSeriesSetting(),
    courses: useSetGroceriesSetting(),
    cesu: useSetCesuFee(),
    frais: useSetFridgeAlert(),
    modes: useSetReheatModes(),
    rayons: useSetAisles(),
    profils: useSetRecipeProfiles(),
  };
  const [brouillon, setBrouillon] = useState<Brouillon>({});
  const [envoi, setEnvoi] = useState(false);
  // Dit dans la barre, pas dans un message : il se poserait sur « Enregistrer ».
  const [echec, setEchec] = useState<string | null>(null);

  const s = series.data;
  const c = courses.data;
  const lu: { [K in Cle]: Reglages[K] | undefined } = {
    calendrier: s && {
      horizonWeeks: s.horizonWeeks,
      confirmDays: s.confirmDays,
      remindDays: s.remindDays,
      releaseDays: s.releaseDays,
    },
    courses: c && {
      budgetMaxCents: c.budgetMaxCents,
      recommendedShoppingFeeMinCents: c.recommendedShoppingFeeMinCents,
      minCancelNoticeMinutes: c.minCancelNoticeMinutes,
      silenceConfirms: c.silenceConfirms,
      instantPayoutFeeBps: c.instantPayoutFeeBps,
      instantPayoutFeeMinCents: c.instantPayoutFeeMinCents,
    },
    cesu: cesu.data && { defaultBps: cesu.data.defaultBps, byTier: cesu.data.byTier },
    frais: frais.data?.days,
    modes: modes.data?.modes,
    rayons: rayons.data?.aisles,
    profils: profils.data?.profiles,
  };
  const lectures: Record<Cle, Lecture> = { calendrier: series, courses, cesu, frais, modes, rayons, profils };

  const changements = (Object.keys(brouillon) as Cle[]).reduce(
    (n, cle) => n + compterChangements(lu[cle], brouillon[cle]),
    0,
  );

  // Fermer ou recharger l'onglet avec une saisie en cours : le navigateur demande d'abord.
  const enCours = changements > 0;
  useEffect(() => {
    if (!enCours) return;
    const retenir = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", retenir);
    return () => window.removeEventListener("beforeunload", retenir);
  }, [enCours]);

  function changer<K extends Cle>(cle: K, valeur: Reglages[K]) {
    setEchec(null);
    setBrouillon((b) => {
      const suite = { ...b, [cle]: valeur };
      // Revenu à la valeur enregistrée : ce n'est plus une modification.
      if (memeValeur(valeur, lu[cle])) delete suite[cle];
      return suite;
    });
  }

  const envoyer: { [K in Cle]: (v: Reglages[K]) => Promise<unknown> } = {
    calendrier: (v) => ecrire.series.mutateAsync({ ...v, enabled: s?.enabled ?? false }),
    courses: (v) => ecrire.courses.mutateAsync(v),
    cesu: (v) => ecrire.cesu.mutateAsync(v),
    frais: (v) => ecrire.frais.mutateAsync(v),
    modes: (v) => ecrire.modes.mutateAsync(v),
    rayons: (v) => ecrire.rayons.mutateAsync(v),
    profils: (v) => ecrire.profils.mutateAsync(v),
  };

  async function enregistrer() {
    const cles = Object.keys(brouillon) as Cle[];
    setEnvoi(true);
    setEchec(null);
    const retours = await Promise.allSettled(
      cles.map((cle) => (envoyer[cle] as (v: unknown) => Promise<unknown>)(brouillon[cle])),
    );
    setEnvoi(false);
    setBrouillon((b) => {
      const reste = { ...b };
      cles.forEach((cle, i) => {
        if (retours[i].status === "fulfilled") delete reste[cle];
      });
      return reste;
    });
    const rejet = retours.find((x) => x.status === "rejected");
    if (rejet) setEchec(`Non enregistré. ${adminErrorMessage(rejet.reason)}`);
    else toast.success("Réglages enregistrés");
  }

  function annuler() {
    setBrouillon({});
    setEchec(null);
  }

  return {
    valeur: <K extends Cle>(cle: K): Reglages[K] | undefined => brouillon[cle] ?? lu[cle],
    lu: <K extends Cle>(cle: K): Reglages[K] | undefined => lu[cle],
    lectures,
    changer,
    changements,
    probleme: refus(brouillon),
    echec,
    envoi,
    enregistrer,
    annuler,
  };
}

export type EtatReglages = ReturnType<typeof useReglages>;
