/* L'heure de Paris, où que soit l'ordinateur.

   Les dates locales (`getDate()`, `getHours()`…) suivent l'appareil, l'API parle en
   instants. Ces deux fonctions passent de l'un à l'autre à l'heure de Paris : ailleurs,
   une session de 9 h se lisait et se déplaçait décalée. En France, elles ne changent
   rien. Les mêmes existent côté site (`batchcooking-web/lib/time.ts`). */

/** Une date locale dont le jour et l'heure se lisent comme sur une horloge de Paris. */
export function aParis(instant: string | number | Date = new Date()): Date {
  const [jour, heure] = new Date(instant)
    .toLocaleString("sv-SE", { timeZone: "Europe/Paris" })
    .split(" ");
  return new Date(`${jour}T${heure}`);
}

/** L'inverse : l'instant où l'horloge de Paris montre ce jour et cette heure. */
export function depuisParis(cadran: Date): Date {
  const voulu = Date.UTC(
    cadran.getFullYear(),
    cadran.getMonth(),
    cadran.getDate(),
    cadran.getHours(),
    cadran.getMinutes(),
  );
  const decalage = (t: number) =>
    Date.parse(
      `${new Date(t).toLocaleString("sv-SE", { timeZone: "Europe/Paris" }).replace(" ", "T")}Z`,
    ) - t;
  // Deux passes : la première peut tomber de l'autre côté d'un changement d'heure.
  const approche = voulu - decalage(voulu);
  return new Date(voulu - decalage(approche));
}

/** L'instant du début de la journée, à Paris. */
export function minuitParis(): string {
  const matin = aParis();
  matin.setHours(0, 0, 0, 0);
  return depuisParis(matin).toISOString();
}

/** « 2026-12-31 » : le jour d'un instant, à Paris. */
export const jourParis = (instant: string | number | Date = new Date()): string =>
  new Date(instant).toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });

/** L'année d'un instant, à Paris. */
export const anneeParis = (instant: string | number | Date = new Date()): number =>
  Number(jourParis(instant).slice(0, 4));
