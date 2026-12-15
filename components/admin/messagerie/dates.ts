/* Les dates de la messagerie : un fil se lit par jour, une liste par récence. */

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

function yesterday(now: Date): Date {
  const d = new Date(now);
  d.setDate(d.getDate() - 1);
  return d;
}

/** La clé d'un jour, pour regrouper les messages. */
export function dayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

/** « Aujourd’hui », « Hier », « Samedi 12 décembre » (avec l'année si ce n'est pas la nôtre). */
export function dayLabel(iso: string, now = new Date()): string {
  const d = new Date(iso);
  if (sameDay(d, now)) return "Aujourd’hui";
  if (sameDay(d, yesterday(now))) return "Hier";
  const label = d.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(d.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {}),
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** Dans la liste : l'heure aujourd'hui, « hier », puis « 12 déc. ». */
export function shortWhen(iso: string, now = new Date()): string {
  const d = new Date(iso);
  if (sameDay(d, now)) {
    return d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }
  if (sameDay(d, yesterday(now))) return "hier";
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    ...(d.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {}),
  });
}

/** « sam. 19 déc. », pour la prestation d'une ligne de la liste. */
export function shortDay(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}
