/* Les dates de la messagerie : un fil se lit par jour, une liste par récence. */

import { anneeParis, jourParis } from "@/lib/time";

const sameDay = (a: Date, b: Date) => jourParis(a) === jourParis(b);

/** La veille à midi : un changement d'heure ne fait pas sauter de jour. */
const yesterday = (now: Date) => new Date(Date.parse(`${jourParis(now)}T12:00:00Z`) - 86_400_000);

/** La clé d'un jour, pour regrouper les messages. */
export const dayKey = (iso: string): string => jourParis(iso);

/** « Aujourd’hui », « Hier », « Samedi 12 décembre » (avec l'année si ce n'est pas la nôtre). */
export function dayLabel(iso: string, now = new Date()): string {
  const d = new Date(iso);
  if (sameDay(d, now)) return "Aujourd’hui";
  if (sameDay(d, yesterday(now))) return "Hier";
  const label = d.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(anneeParis(d) !== anneeParis(now) ? { year: "numeric" } : {}),
    timeZone: "Europe/Paris",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** Dans la liste : l'heure aujourd'hui, « hier », puis « 12 déc. ». */
export function shortWhen(iso: string, now = new Date()): string {
  const d = new Date(iso);
  if (sameDay(d, now)) {
    return d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
  }
  if (sameDay(d, yesterday(now))) return "hier";
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    ...(anneeParis(d) !== anneeParis(now) ? { year: "numeric" } : {}),
    timeZone: "Europe/Paris",
  });
}

/** « sam. 19 déc. », pour la prestation d'une ligne de la liste. */
export function shortDay(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Europe/Paris",
  });
}
