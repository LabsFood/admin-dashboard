import type { LabsFoodMenu, MealRow, MealStatus } from "@/lib/api/catalog";

/* ─────────────────────────────────────────────────────────────────────────────
   Plats & menus Lab's Food — trois patrimoines, trois onglets.

   - **Plats** (`GET /admin/meals`) : la bibliothèque de la maison.
   - **Menus** (`GET /admin/menus`) : des assemblages de ces plats, qu'un batch
     cooker peut adopter une fois publiés.
   - **Semaines** (`GET /admin/menu-weeks`) : l'ardoise d'une semaine ISO.

   Le contenu écrit par les batch cookers n'est pas ici : il ne s'édite pas, il
   se modère. Voir /moderation.
   ───────────────────────────────────────────────────────────────────────────── */

export type Tab = "plats" | "menus" | "semaines";

export type Filter = "all" | MealStatus;

export type Tri = "az" | "za";

export const TRIS: { id: Tri; label: string }[] = [
  { id: "az", label: "Nom, de A à Z" },
  { id: "za", label: "Nom, de Z à A" },
];

/** Ordre alphabétique français : « Éclair » se range à E, « œuf » à O. */
export const alphabetique =
  <T,>(nom: (x: T) => string, tri: Tri) =>
  (a: T, b: T) =>
    (tri === "az" ? 1 : -1) *
    nom(a).localeCompare(nom(b), "fr", { sensitivity: "base", numeric: true });

/** Les plats d'un menu : ceux que l'API déplie, ou ceux que ses ids désignent. */
export const menuDishes = (menu: LabsFoodMenu, library: MealRow[]) =>
  menu.dishes ??
  (menu.dishIds ?? [])
    .map((id) => library.find((m) => m.id === id))
    .filter((m): m is NonNullable<typeof m> => m !== undefined);

/** Reference stable : `?? []` fabriquerait un tableau neuf a chaque rendu. */
export const NONE: MealRow[] = [];
