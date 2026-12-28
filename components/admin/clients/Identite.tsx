"use client";

import {
  CalendarClock,
  CalendarRange,
  Home,
  Lock,
  Mail,
  MapPin,
  Phone,
  type LucideIcon,
} from "lucide-react";
import PhotoDeProfil from "@/components/admin/PhotoDeProfil";
import WriteToUserButton from "@/components/admin/WriteToUserButton";
import InfoPopover from "@/components/ui/InfoPopover";
import type { ClientView } from "@/lib/api/adapt";
import { activityLine, shortDate } from "./activite";

const DASH = "—";

/** Qui est ce client, comment le joindre, et le bouton pour lui écrire. */
export function CarteIdentite({ client }: { client: ClientView }) {
  const suivi = activityLine(client);
  return (
    <section className="rounded-3xl bg-navy p-6 text-white">
      <div className="flex flex-col items-center text-center">
        <PhotoDeProfil
          userId={client.userId}
          nom={client.name}
          url={client.avatarUrl}
          tone="terra"
          className="h-20 w-20 rounded-full font-display text-2xl"
        />
        <h1 className="mt-3 max-w-full font-display text-xl font-bold [overflow-wrap:anywhere]">
          {client.name}
        </h1>
        {client.archived ? (
          <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-white/80">
            Archivé
            <InfoPopover
              label="Que veut dire « Archivé » ?"
              className="text-white/70 hover:text-white"
            >
              Compte supprimé par le client. Gardé jusqu’à la fin de la durée légale, puis
              effacé.
            </InfoPopover>
          </p>
        ) : client.blockedAt ? (
          <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-white">
            <Lock className="h-3.5 w-3.5 text-terra-soft" aria-hidden />
            Compte bloqué
            <InfoPopover
              label="Que veut dire « Compte bloqué » ?"
              className="text-white/70 hover:text-white"
            >
              L’équipe a fermé son espace : il ne peut plus rien faire sur le site.
            </InfoPopover>
          </p>
        ) : (
          <>
            {client.createdAt && (
              <p className="mt-1.5 text-xs text-white/70">
                Client depuis le {dateComplete(client.createdAt)}
              </p>
            )}
            {suivi?.relance && (
              <p className="mt-1 text-xs font-semibold text-terra-soft">{suivi.text}</p>
            )}
          </>
        )}
      </div>
      <div className="mt-4 space-y-2 text-xs text-white/80">
        <Coordonnee Icon={Mail}>{client.email || DASH}</Coordonnee>
        <Coordonnee Icon={Phone}>{client.phone ?? "Téléphone non renseigné"}</Coordonnee>
        <Coordonnee Icon={MapPin}>{client.address ?? "Adresse non renseignée"}</Coordonnee>
      </div>
      {!client.archived && (
        <WriteToUserButton userId={client.userId} variant="primary" className="mt-5 w-full" />
      )}
    </section>
  );
}

function Coordonnee({ Icon, children }: { Icon: LucideIcon; children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2">
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-terra-soft" aria-hidden />
      <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
    </p>
  );
}

export function Reperes({ client }: { client: ClientView }) {
  // La dernière session payée peut être à venir.
  const aVenir = !!client.lastSessionAt && new Date(client.lastSessionAt) > new Date();
  return (
    <div className="grid grid-cols-3 gap-3">
      <Repere Icon={CalendarRange} label="Sessions" value={client.sessionsCount ?? DASH} />
      <Repere
        Icon={CalendarClock}
        label={aVenir ? "À venir" : "Dernière"}
        value={client.lastSessionAt ? shortDate(client.lastSessionAt) : DASH}
      />
      <Repere Icon={Home} label="Foyer" value={client.householdSize ?? DASH} />
    </div>
  );
}

function Repere({
  Icon,
  label,
  value,
}: {
  Icon: LucideIcon;
  label: string;
  value: string | number;
}) {
  return (
    <div className="card p-3 text-center">
      <Icon className="mx-auto h-4 w-4 text-terra" aria-hidden />
      <p className="mt-1.5 font-display text-base font-bold tabular-nums text-navy">{value}</p>
      <p className="text-xs uppercase tracking-wide text-ink-soft">{label}</p>
    </div>
  );
}

/** « 4 nov. 2026 » : l'année toujours, une fiche se lit longtemps après. */
export const dateComplete = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Europe/Paris",
  });
