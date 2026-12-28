"use client";

import { AlertTriangle, Bell } from "lucide-react";
import InfoPopover from "@/components/ui/InfoPopover";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import {
  useNotificationsAppareil,
  type EtatNotifications,
  type SujetEquipe,
} from "@/lib/notifications/appareil";
import { Section, Toggle } from "./Formulaire";

const TEXTE: Record<EtatNotifications, string> = {
  actives: "Choisissez ci-dessous ce qui s’affiche.",
  inactives: "Activez-les pour choisir vos sujets.",
  bloquees: "Elles sont bloquées : autorisez-les dans les réglages du navigateur.",
  impossibles: "Ce navigateur ne peut pas en recevoir ici.",
};

const SUJETS: { id: SujetEquipe; titre: string; detail: string }[] = [
  { id: "bookings", titre: "Réservations", detail: "Nouvelle réservation, annulation, rétractation." },
  { id: "requests", titre: "Demandes sur-mesure", detail: "Une demande arrive ou attend un batch cooker." },
  { id: "messages", titre: "Messages", detail: "Message à l’équipe, ou formulaire de contact." },
  { id: "todo", titre: "À traiter", detail: "Litige, candidature ou RIB à vérifier, avis signalé." },
];

/** Les notifications de l'admin connecté : cet appareil, puis les sujets. */
export function Notifications() {
  const { lecture, changer, choisir } = useNotificationsAppareil();
  const toast = useToast();
  const refus = (erreur: unknown) => toast.error("Réglage non enregistré", adminErrorMessage(erreur));
  const donnees = lecture.data;
  const actives = donnees?.etat === "actives";
  const reglable = actives || donnees?.etat === "inactives";

  return (
    <Section title="Notifications" Icon={Bell}>
      {lecture.isError ? (
        <p role="alert" className="flex items-start gap-1.5 text-[12px] text-danger">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {adminErrorMessage(lecture.error)}
        </p>
      ) : !donnees ? (
        <Skeleton className="h-28 rounded-xl" />
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-navy">
                {/Android|iPhone|iPad|iPod/.test(navigator.userAgent)
                  ? "Sur ce téléphone"
                  : "Sur cet ordinateur"}
                <InfoPopover label="Comment marchent les notifications ?">
                  Ce bouton vaut pour cet appareil seulement ; les sujets, pour tous vos appareils.
                </InfoPopover>
              </p>
              <p className="text-xs text-ink-soft">{TEXTE[donnees.etat]}</p>
            </div>
            {reglable && (
              <Toggle
                on={changer.isPending ? !!changer.variables : actives}
                disabled={changer.isPending}
                label="Notifications sur cet appareil"
                onChange={(oui) => changer.mutate(oui, { onError: refus })}
              />
            )}
          </div>
          {actives && (
            <ul className="divide-y divide-[rgba(0,35,75,0.06)] rounded-xl border border-[rgba(0,35,75,0.1)] px-4 py-1">
              {SUJETS.map(({ id, titre, detail }) => (
                <li key={id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-navy">{titre}</p>
                    <p className="text-xs text-ink-soft">{detail}</p>
                  </div>
                  <Toggle
                    on={!donnees.coupes.includes(id)}
                    label={titre}
                    onChange={(oui) => choisir.mutate({ sujet: id, oui }, { onError: refus })}
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Section>
  );
}
