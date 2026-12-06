import { ApiError } from "@/lib/api/client";

/* ─────────────────────────────────────────────────────────────────────────────
   Une action sur plusieurs lignes, quand l'API n'a pas de route groupée : un
   appel par ligne, l'un après l'autre. Un refus n'arrête pas les suivantes ; il
   revient dans le bilan. Une session perdue ou une API injoignable, si : la
   suite échouerait de la même façon.
   ───────────────────────────────────────────────────────────────────────────── */

export interface BilanLot<T> {
  faits: T[];
  refus: { item: T; erreur: unknown }[];
}

export async function enLot<T>(
  items: readonly T[],
  geste: (item: T) => Promise<unknown>,
): Promise<BilanLot<T>> {
  const bilan: BilanLot<T> = { faits: [], refus: [] };
  for (const [i, item] of items.entries()) {
    try {
      await geste(item);
      bilan.faits.push(item);
    } catch (erreur) {
      bilan.refus.push({ item, erreur });
      const bloque = erreur instanceof ApiError && [0, 401, 403, 429].includes(erreur.status);
      if (bloque) {
        bilan.refus.push(...items.slice(i + 1).map((reste) => ({ item: reste, erreur })));
        break;
      }
    }
  }
  return bilan;
}

/** « 3 fiches », « 1 fiche ». */
export const compte = (n: number, un: string, plusieurs = `${un}s`) =>
  `${n} ${n > 1 ? plusieurs : un}`;
