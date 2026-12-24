import type { MealRow, MenuWeek } from "@/lib/api/catalog";
import { ApiError } from "@/lib/api/client";
import { adminErrorMessage } from "@/lib/api/errors";

/** L'ardoise d'une semaine : ce que l'API déplie, ou ce que les ids désignent. */
export interface WeekDish {
  id: string;
  name: string;
  imageUrl: string | null;
  country: string | null;
}

export function weekMeals(
  week: MenuWeek | undefined | null,
  library: MealRow[],
): WeekDish[] {
  if (!week) return [];
  if (week.meals && week.meals.length > 0) return week.meals;
  return (week.mealIds ?? [])
    .map((id) => library.find((m) => m.id === id))
    .filter((m): m is MealRow => m !== undefined)
    .map(({ id, name, imageUrl, country }) => ({
      id,
      name,
      imageUrl,
      country,
    }));
}

/** Les ids d'une ardoise, que l'API les déplie ou non. */
export function weekMealIds(week: MenuWeek): string[] {
  if (week.mealIds && week.mealIds.length > 0) return week.mealIds;
  return (week.meals ?? []).map((m) => m.id);
}

/** L'ordre compte : c'est celui que les clients liront. */
export function memeOrdre(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

/**
 * `adminErrorMessage` parle des comptes : son message de `409` évoque une
 * adresse email. Ici un conflit n'a qu'une cause, et elle se nomme.
 */
export function semaineErreur(error: unknown): string {
  if (error instanceof ApiError && error.status === 409) {
    return "Cette semaine ISO a déjà son ardoise côté API. Rechargez l'écran : une autre session vient peut-être de la créer.";
  }
  return adminErrorMessage(error);
}
