/** « lundi 28 décembre à 10 h 12 » */
export function momentComplet(iso: string): string {
  const jour = new Date(iso).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return `${jour} à ${heure(iso)}`;
}

/** « 10 h 12 », insécable. */
export function heure(iso: string): string {
  const d = new Date(iso);
  return `${d.getHours()}\u00a0h\u00a0${String(d.getMinutes()).padStart(2, "0")}`;
}

/** « aujourd’hui », sinon « le 27 décembre » */
export function jourCourt(iso: string): string {
  const d = new Date(iso);
  if (d.toDateString() === new Date().toDateString()) return "aujourd’hui";
  return `le ${d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}`;
}
