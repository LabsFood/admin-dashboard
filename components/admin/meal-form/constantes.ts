import { CONTINENTS, continentLabel } from "@/lib/catalog-labels";
import type { Difficulty, MealStatus } from "@/lib/api/catalog";

/* ─────────────────────────────────────────────────────────────────────────────
   Écrire un plat Lab's Food — `POST /admin/meals`, `PATCH /admin/meals/{id}`.

   L'API n'exige que le nom et le temps de préparation. Tout le reste est
   facultatif de son point de vue, mais pas du point de vue du client : un plat
   sans pays ne colore pas sa carte culinaire, un plat dont les lignes ne sont
   pas toutes reliées à la liste commune n'a pas d'allergènes complets. L'écran
   le dit avant d'enregistrer, et n'empêche rien : c'est l'admin qui décide.

   Les allergènes ne s'écrivent plus : ils se calculent des lignes (Recettes
   §6.1). L'admin n'en ajoute que « à la main » (`addedAllergens`).
   ───────────────────────────────────────────────────────────────────────────── */

export const STATUSES: MealStatus[] = ["draft", "published", "archived"];

export const CONTINENTS_BY_NAME = [...CONTINENTS].sort((a, b) =>
  continentLabel[a].localeCompare(continentLabel[b], "fr"),
);

export const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
