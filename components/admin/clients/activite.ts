/**
 * Ce que la console dit d'un client, à partir de ses sessions : une ligne de
 * faits sous le nom, et l'alerte « sans nouvelles » quand la dernière session
 * date de plus de trois mois.
 */

import { anneeParis, jourParis } from "@/lib/time";

/** Même seuil que l'API (`DORMANT_AFTER_DAYS` côté backend). */
export const DORMANT_AFTER_DAYS = 90;

const DAY = 24 * 60 * 60 * 1000;

/** "2026-08-03" → "3 août", avec l'année si ce n'est pas l'année en cours. */
export function shortDate(iso: string, now = new Date()): string {
  const d = new Date(iso);
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    ...(anneeParis(d) !== anneeParis(now) ? { year: "numeric" } : {}),
    timeZone: "Europe/Paris",
  });
}

/** Mois entiers depuis la dernière session, si elle a plus de 90 jours. */
export function monthsSilent(
  lastSessionAt: string | null,
  now = new Date(),
): number | null {
  if (!lastSessionAt) return null;
  const days = (now.getTime() - new Date(lastSessionAt).getTime()) / DAY;
  if (days < DORMANT_AFTER_DAYS) return null;
  return Math.max(3, Math.floor(days / 30));
}

export interface ActivityLine {
  text: string;
  /** Client à relancer : la seule ligne colorée. */
  relance: boolean;
}

/**
 * « 12 sessions · dernière le 3 août », « Aucune session · inscrit le 28 nov. »,
 * « Sans nouvelles depuis 4 mois ». `null` quand l'API n'a rien dit.
 */
export function activityLine(
  c: {
    sessionsCount: number | null;
    lastSessionAt: string | null;
    createdAt: string | null;
  },
  now = new Date(),
): ActivityLine | null {
  if (c.sessionsCount == null) return null;
  if (c.sessionsCount === 0) {
    return {
      text: c.createdAt
        ? `Aucune session · inscrit le ${shortDate(c.createdAt, now)}`
        : "Aucune session",
      relance: false,
    };
  }
  const silent = monthsSilent(c.lastSessionAt, now);
  if (silent != null) {
    return { text: `Sans nouvelles depuis ${silent} mois`, relance: true };
  }
  const n = c.sessionsCount;
  const count = `${n} session${n > 1 ? "s" : ""}`;
  if (!c.lastSessionAt) return { text: count, relance: false };
  const when = shortDate(c.lastSessionAt, now);
  const upcoming = new Date(c.lastSessionAt).getTime() > now.getTime();
  const label = upcoming ? "prochaine le" : n > 1 ? "dernière le" : "le";
  return { text: `${count} · ${label} ${when}`, relance: false };
}

/** Le jour d'avant, à Paris (midi : un changement d'heure ne fait pas sauter de jour). */
const veille = (now: Date) => jourParis(Date.parse(`${jourParis(now)}T12:00:00Z`) - DAY);

/** « aujourd’hui à 18:42 », « hier à 18:42 », puis « le 20 déc. ». */
export function moment(iso: string, now = new Date()): string {
  const d = new Date(iso);
  const heure = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
  if (jourParis(d) === jourParis(now)) return `aujourd’hui à ${heure}`;
  if (jourParis(d) === veille(now)) return `hier à ${heure}`;
  return `le ${shortDate(iso, now)}`;
}
