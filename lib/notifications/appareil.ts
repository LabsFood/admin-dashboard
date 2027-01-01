"use client";

import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiFetch } from "@/lib/api/client";
import { abonnementAJour, abonner } from "./abonnement";

/* ─────────────────────────────────────────────────────────────────────────────
   Les notifications de l'équipe sur cet appareil (`/me/push`). Les recevoir se règle
   par appareil ; les sujets se règlent pour le compte de l'admin.
   ───────────────────────────────────────────────────────────────────────────── */

export type SujetEquipe = "bookings" | "requests" | "messages" | "todo";

/** `bloquees` : refusées dans le navigateur, lui seul peut revenir dessus. */
export type EtatNotifications = "actives" | "inactives" | "bloquees" | "impossibles";

interface Lecture {
  publicKey: string | null;
  /** Les sujets coupés. */
  coupes: string[];
  etat: EtatNotifications;
}

type Appel = ReturnType<typeof useApiFetch>;

const CLE = ["me", "push"] as const;

const possibles = () =>
  typeof window !== "undefined" &&
  "serviceWorker" in navigator &&
  "PushManager" in window &&
  "Notification" in window;

async function envoyer(apiFetch: Appel, abo: PushSubscription) {
  const { endpoint, keys } = abo.toJSON();
  await apiFetch("/me/push/subscriptions", {
    method: "PUT",
    body: { endpoint, p256dh: keys?.p256dh, auth: keys?.auth },
  });
}

export function useNotificationsAppareil() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  const { isSignedIn } = useAuth();

  const lecture = useQuery({
    queryKey: CLE,
    enabled: !!isSignedIn,
    retry: false,
    queryFn: async (): Promise<Lecture> => {
      const { publicKey, mutedTopics: coupes = [] } = await apiFetch<{
        publicKey: string | null;
        mutedTopics?: string[];
      }>("/me/push");
      if (!publicKey || !possibles()) return { publicKey, coupes, etat: "impossibles" };
      if (Notification.permission === "denied") return { publicKey, coupes, etat: "bloquees" };
      const sw = await navigator.serviceWorker.getRegistration();
      const abo = sw ? await abonnementAJour(sw, publicKey) : null;
      if (!abo) return { publicKey, coupes, etat: "inactives" };
      // Le navigateur renouvelle parfois son adresse : l'API garde la dernière.
      await envoyer(apiFetch, abo);
      return { publicKey, coupes, etat: "actives" };
    },
  });

  const changer = useMutation({
    mutationFn: async (oui: boolean) => {
      if (!oui) return retirerCetAppareil(apiFetch);
      // Avant toute attente réseau : la fenêtre du navigateur exige un geste tout juste fait.
      if ((await Notification.requestPermission()) !== "granted") return;
      const publicKey = lecture.data?.publicKey;
      if (!publicKey) return;
      await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
      const abo = await abonner(await navigator.serviceWorker.ready, publicKey);
      try {
        await envoyer(apiFetch, abo);
      } catch (erreur) {
        await abo.unsubscribe();
        throw erreur;
      }
    },
    onSettled: () => qc.invalidateQueries({ queryKey: CLE }),
  });

  function basculer(sujet: SujetEquipe, oui: boolean) {
    qc.setQueryData<Lecture>(
      CLE,
      (l) =>
        l && {
          ...l,
          coupes: oui ? l.coupes.filter((c) => c !== sujet) : [...l.coupes, sujet],
        },
    );
  }

  const choisir = useMutation({
    mutationFn: ({ sujet, oui }: { sujet: SujetEquipe; oui: boolean }) =>
      apiFetch("/me/push/topics", { method: "PATCH", body: { topic: sujet, enabled: oui } }),
    // L'interrupteur bouge tout de suite ; un refus le remet où il était.
    onMutate: async ({ sujet, oui }) => {
      await qc.cancelQueries({ queryKey: CLE });
      basculer(sujet, oui);
    },
    onError: (_erreur, { sujet, oui }) => basculer(sujet, !oui),
  });

  return { lecture, changer, choisir };
}

/** Au réglage et à la déconnexion : le prochain compte ne reçoit pas les avis du précédent. */
export async function retirerCetAppareil(apiFetch: Appel): Promise<void> {
  if (!possibles()) return;
  const sw = await navigator.serviceWorker.getRegistration();
  const abo = await sw?.pushManager.getSubscription();
  if (!abo) return;
  // D'abord l'appareil : même si l'API ne répond pas, il ne reçoit plus rien.
  await abo.unsubscribe();
  await apiFetch("/me/push/subscriptions", { method: "DELETE", body: { endpoint: abo.endpoint } });
}
