"use client";

import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { ApiError, useApiFetch } from "./client";
import { enLot } from "@/lib/lot";
import type { PageMeta } from "./types";
import { displayQuantity } from "@/lib/recipe-fields";
import { aParis } from "@/lib/time";
import type { Schemas } from "./schema.gen";

/* ─────────────────────────────────────────────────────────────────────────────
   Le catalogue Lab's Food, côté console.

   Deux patrimoines distincts, qu'il ne faut pas confondre :

   - **les plats Lab's Food** (`/admin/meals`) : écrits par la maison. Un plat
     `published` peut entrer dans une semaine de menu ou être proposé à un
     batch cooker. `chefProfileId` y vaut toujours `null`.
   - **le contenu des batch cookers** (`/admin/dishes`, `/admin/menus/{id}/…`) :
     écrit par eux, que la console ne crée pas et ne modifie pas — elle le
     relit, le suspend, ou lève la suspension. Voir `moderation.ts`.

   Les réponses de liste ne sont pas documentées dans le Swagger (`200` sans
   schéma) sauf pour `/admin/meals`. On accepte donc indifféremment un tableau
   nu ou l'enveloppe `{ data, meta }` : le jour où l'API tranche, rien ne casse.
   ───────────────────────────────────────────────────────────────────────────── */

export type MealStatus = "draft" | "published" | "archived";
export type Continent = "africa" | "americas" | "asia" | "europe" | "middle_east";
export type Difficulty = "easy" | "medium" | "hard";
/** Les 7 types de `GET /referentials/dish-categories`. */
export type DishCategory =
  | "main"
  | "starter"
  | "soup"
  | "side"
  | "dessert"
  | "breakfast"
  | "sauce";
export type MenuPeriod = "week" | "month";

export interface Ingredient {
  name: string;
  qty?: number | string | null;
  unit?: string | null;
  aisle?: string | null;
  /** Où l'acheter, ou ce que c'est : une adresse `http(s)`. */
  link?: string | null;
  /** À vérifier (recette importée) : empêche « Prête ». */
  toVerify?: boolean;
  /** La même quantité quel que soit le nombre de portions (§4.12). */
  fixedQuantity?: boolean;
  /** L'entrée de la liste commune (§4.10) : régimes et saisons s'en calculent. */
  catalogIngredientId?: string | null;
  /** Facultatif : ses allergènes ne sont que conditionnels. */
  optional?: boolean;
  precision?: string | null;
  preparation?: string | null;
  group?: string | null;
  hiddenFromClient?: boolean;
  rawText?: string | null;
}

export type CatalogIngredientStatus = "active" | "pending" | "inactive" | "merged";

/** Une entrée de la liste commune d'ingrédients (§4.10), ou l'ingrédient privé d'un batch cooker. */
export interface CatalogIngredient {
  id: string;
  name: string;
  /** Autres noms, en minuscules. */
  aliases: string[];
  /** Codes de `GET /referentials/computed-diets`. */
  diets: string[];
  /** Mois 1 à 12 ; vide : pas de saison. */
  seasonMonths: number[];
  /** Code de `GET /referentials/aisles` ; `null` : à compléter. */
  aisle?: string | null;
  /** Les 14 codes, dans l'ordre de l'annexe. */
  allergens?: string[];
  /** Déclaré sans aucun des 14 allergènes. */
  allergensNone?: boolean;
  isBasic?: boolean;
  status?: CatalogIngredientStatus;
  /**
   * `null` : entrée commune ; sinon l'ingrédient privé de ce batch cooker.
   * Absent de `GET /ingredients?search=`, qui dit `private` à la place.
   */
  chefProfileId?: string | null;
  /** `GET /ingredients?search=` : vrai pour l'entrée privée d'un batch cooker. */
  private?: boolean;
  /** Le batch cooker d'une entrée privée (nom affichable) ; `null` : entrée commune. */
  chef?: { id: string; displayName: string } | null;
  mergedIntoId?: string | null;
  reviewedAt?: string | null;
  reviewedByUserId?: string | null;
  createdByUserId?: string | null;
  createdAt?: string;
  updatedAt?: string;
  /** Un report de cette entrée n'a pas abouti : à relancer. */
  carryPending?: boolean;
}

export interface CatalogIngredientInput {
  name?: string;
  aliases?: string[];
  diets?: string[];
  seasonMonths?: number[];
  aisle?: string;
  allergens?: string[];
  allergensNone?: boolean;
  isBasic?: boolean;
  /** Seulement sur une entrée commune active ou inactive (sinon 422). */
  status?: "active" | "inactive";
}

/** « À compléter » : sans rayon, ou ni allergènes ni « aucun ». */
export const isIncomplete = (i: CatalogIngredient) =>
  !i.aisle || ((i.allergens?.length ?? 0) === 0 && !i.allergensNone);

/** Les régimes qu'un rayon exclut : une viande n'est ni végétarienne, ni végane, ni pescétarienne. */
const REGIMES_EXCLUS: Record<string, readonly string[]> = {
  boucherie: ["vegetarian", "vegan", "pescetarian"],
  poissonnerie: ["vegetarian", "vegan"],
};

/**
 * Les régimes notés qui contredisent le rayon (cahier du 23/12 : un haut de cuisse de poulet
 * noté végétalien). Sans rayon, on ne sait pas : la fiche est déjà « À compléter ».
 */
export const regimesImpossibles = (i: Pick<CatalogIngredient, "aisle" | "diets">): string[] =>
  i.diets.filter((d) => REGIMES_EXCLUS[i.aisle ?? ""]?.includes(d));

/** Le bilan d'un report dans les recettes (§7.3). */
export interface Propagation {
  dishes: number;
  reverified: number;
  chefs: number;
  skipped: number;
  failed: number;
}

/** `GET /admin/ingredients/{id}/impact` */
export interface IngredientImpact {
  dishes: number;
  chefs: number;
  verifiedDishes: number;
}

/** Réponse de `PATCH`, `validate` et `merge`. */
/** Le client a cessé d'attendre : le serveur, lui, continue peut-être. */
export const isTimeout = (e: unknown) =>
  e instanceof ApiError && e.status === 0 && /à temps/.test(e.message);

export const TIMEOUT_HINT =
  "L'opération continue peut-être côté serveur : vérifiez la liste, puis relancez le report si besoin.";

export interface IngredientWrite {
  ingredient: CatalogIngredient;
  propagation: Propagation | null;
}

export interface ImportReport {
  created: number;
  updated: number;
  unchanged: number;
  errors: { line: number; message: string }[];
  /** Les entrées mises à jour par un import confirmé (vide en simulation). */
  updatedIds?: string[];
  propagation: Propagation | null;
}

export interface IngredientFilters {
  search: string;
  status: string;
  aisle: string;
  incomplete: boolean;
  /** `""` : tous ; `"yes"` : relus ; `"no"` : pas encore. */
  reviewed: "" | "yes" | "no";
  /** Seulement les entrées dont le report est à relancer. */
  carryPending?: boolean;
}

/** Une étape (§4.5) : sans type, la fiche n'est pas « Prête ». */
export interface Step {
  order?: number;
  text: string;
  type: string | null;
  durationMinutes: number | null;
}

/** §4.6 : les modes viennent de la liste réglée dans Paramètres. */
export interface Reheating {
  modes?: string[];
  /** Le premier des modes, pour les fiches écrites avant la liste. */
  mode?: string | null;
  temperature?: number | null;
  minutes?: number | null;
  note?: string | null;
  container?: string | null;
}

/** Un point qui manque, tel que l'API le nomme (`field` désigne le champ). */
export interface Problem {
  code: string;
  field: string;
  message: string;
}

/** Recettes §4.11, calculé par l'API. */
export interface Readiness {
  ready: boolean;
  problems: Problem[];
  toPublish: Problem[];
  warnings: Problem[];
}

export interface Storage {
  method?: string | null;
  days?: number | null;
  container?: string | null;
  /** Absent ou `null` : pas encore répondu (anciennes recettes). */
  freezable?: boolean | null;
  freezerMonths?: number | null;
  thawing?: string | null;
}

/** `MealResponseDto` — un plat de la maison. */
export interface Meal {
  id: string;
  /** `null` sur ces routes : un plat Lab's Food n'a pas de propriétaire chef. */
  chefProfileId: string | null;
  /** Attribution seule : n'ouvre aucun droit d'édition. */
  createdByUserId: string | null;
  /** Renseigné quand le plat est réservé à un batch cooker (`/offer`). */
  offeredToChefProfileId: string | null;
  name: string;
  description: string | null;
  imageUrl: string | null;
  continent: Continent | null;
  /** ISO 3166-1 alpha-2 — colore la carte culinaire du client. */
  country: string | null;
  portions: number | null;
  /** Minutes. */
  prepTime: number;
  cookTime: number | null;
  dietaryTags: string[];
  /** Calculés d'après les lignes, plus `addedAllergens`. */
  allergens: string[];
  /** Ceux que seules des lignes facultatives apportent (déjà dans `allergens`). */
  conditionalAllergens?: string[];
  /** Ajoutés à la main. */
  addedAllergens?: string[];
  /** Pour chaque allergène, les ingrédients qui l'apportent, si l'API les rend. */
  allergenSources?: Record<string, string[]>;
  /** Version de la fiche, renvoyée à l'enregistrement pour détecter un conflit entre onglets. */
  lockVersion?: number;
  allergensNone: boolean;
  customDiets: string[];
  customAllergens: string[];
  category: DishCategory | null;
  reheating: Reheating | null;
  storage: Storage | null;
  publishedAt: string | null;
  calories: number | null;
  difficulty: Difficulty | null;
  /**
   * Documenté comme `object` : les plats écrits avant le changement de format
   * peuvent porter autre chose qu'une liste de `{ name, qty, unit }`. Passer
   * par `ingredientLines()` plutôt que d'itérer à l'aveugle.
   */
  ingredients: unknown;
  /** `Step[]` ; texte seul pour une fiche écrite avant les types (lire par `readSteps`). */
  steps: unknown;
  /** Texte libre, jamais contrôlé (§4.7). */
  equipment?: string[];
  /** Pour la maison, l'enregistrement vaut confirmation, si des allergènes sont déclarés. */
  allergensVerifiedAt?: string | null;
  recipeVersion?: number;
  readiness?: Readiness;
  /** §4.8 : halal, casher, déclarés. */
  declaredDiets?: string[];
  profiles?: string[];
  /** Mois choisis à la place du calcul ; vide : aucun. */
  seasonsOverride?: number[];
  /** Calculé d'après la liste commune ; null tant qu'une ligne n'y est pas reliée. */
  classification?: { diets: string[]; seasonMonths: number[] } | null;
  isFeatured: boolean;
  status: MealStatus;
  createdAt: string;
  updatedAt: string;
}

/** Une ligne de `GET /admin/meals?view=list` : le plat sans sa recette, trop lourde pour une liste. */
export type MealRow = Pick<
  Meal,
  | "id"
  | "offeredToChefProfileId"
  | "name"
  | "description"
  | "imageUrl"
  | "continent"
  | "country"
  | "portions"
  | "prepTime"
  | "cookTime"
  | "dietaryTags"
  | "customDiets"
  | "allergens"
  | "allergensNone"
  | "customAllergens"
  | "category"
  | "calories"
  | "difficulty"
  | "isFeatured"
  | "status"
  | "createdAt"
  | "updatedAt"
> & { readiness?: Pick<Readiness, "ready"> };

/** Corps de `POST /admin/meals` — seuls `name` et `prepTime` sont exigés. */
export interface MealInput {
  name: string;
  prepTime: number;
  description?: string | null;
  dietaryTags?: string[];
  customDiets?: string[];
  /** Les 14 codes ajoutés à la main ; le reste se calcule des lignes. */
  addedAllergens?: string[];
  customAllergens?: string[];
  ingredients?: Ingredient[];
  category?: DishCategory | null;
  cookTime?: number | null;
  reheating?: Reheating | null;
  storage?: Storage | null;
  imageUrl?: string | null;
  continent?: Continent | null;
  country?: string | null;
  portions?: number | null;
  calories?: number | null;
  difficulty?: Difficulty | null;
  steps?: Step[];
  equipment?: string[];
  declaredDiets?: string[];
  profiles?: string[];
  seasonsOverride?: number[];
  isFeatured?: boolean;
  status?: MealStatus;
  /** La version lue : l'API refuse (409 RECIPE_CONFLICT) si la fiche a changé depuis. */
  lockVersion?: number;
}

/** Un menu Lab's Food : un assemblage ordonné de plats de la maison. */
export interface LabsFoodMenu {
  id: string;
  title: string;
  pitch: string | null;
  period: MenuPeriod | null;
  shoppingIncluded: boolean;
  status: MealStatus;
  /** Photo de couverture, depuis `POST /admin/menus/{id}/photo/*`. */
  imageUrl?: string | null;
  offeredToChefProfileId?: string | null;
  publishedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  /** Soit les plats dépliés, soit rien — auquel cas `dishIds` fait foi. */
  dishes?: Array<Pick<Meal, "id" | "name" | "imageUrl" | "country" | "status">>;
  dishIds?: string[];
}

export interface LabsFoodMenuInput {
  title: string;
  pitch?: string | null;
  period?: MenuPeriod;
  shoppingIncluded?: boolean;
  /** Dans l'ordre d'affichage. Des ids de `GET /admin/meals`. */
  dishIds?: string[];
  status?: MealStatus;
}

/** Une semaine de menu : l'ardoise publique d'une semaine ISO. */
export interface MenuWeek {
  id: string;
  year: number;
  weekNumber: number;
  status?: MealStatus;
  startDate?: string | null;
  endDate?: string | null;
  mealIds?: string[];
  meals?: Array<Pick<Meal, "id" | "name" | "imageUrl" | "country">>;
  createdAt?: string;
  updatedAt?: string;
}

export type MenuWeekInput = Schemas["CreateMenuWeekDto"];

/* ── Lecture tolérante ─────────────────────────────────────────────────────── */

/**
 * Extrait la liste d'une réponse, qu'elle arrive nue ou enveloppée. Les clés
 * sont celles que l'API utilise déjà ailleurs (`data`, et le nom de la
 * ressource pour les référentiels).
 */
export function unwrapList<T>(res: unknown, ...keys: string[]): T[] {
  if (Array.isArray(res)) return res as T[];
  if (res && typeof res === "object") {
    const o = res as Record<string, unknown>;
    for (const k of ["data", "items", ...keys]) {
      if (Array.isArray(o[k])) return o[k] as T[];
    }
  }
  return [];
}

/** La pagination, si la réponse en porte une. */
export function unwrapMeta(res: unknown): PageMeta | null {
  if (res && typeof res === "object") {
    const meta = (res as Record<string, unknown>).meta;
    if (meta && typeof meta === "object") return meta as PageMeta;
  }
  return null;
}

/**
 * Les ingrédients tels qu'ils sont lisibles, quel que soit le format stocké :
 * liste d'objets `{ name, qty, unit }`, liste de chaînes, ou dictionnaire des
 * tout premiers plats. Retourne une ligne par ingrédient.
 */
export function ingredientLines(raw: unknown): string[] {
  const asLine = (v: unknown): string | null => {
    if (typeof v === "string") return v.trim() || null;
    if (!v || typeof v !== "object") return null;
    const o = v as Record<string, unknown>;
    const name = typeof o.name === "string" ? o.name.trim() : "";
    if (!name) return null;
    // Les 14 codes d'unité s'écrivent comme l'API : « 1,5 kg », « selon le goût ».
    const unit = typeof o.unit === "string" ? o.unit : "";
    const n = o.qty == null || o.qty === "" ? null : Number(o.qty);
    const amount =
      unit === "to_taste" || (n !== null && Number.isFinite(n))
        ? displayQuantity(n !== null && Number.isFinite(n) ? n : null, unit)
        : unit
          ? displayQuantity(null, unit)
          : "";
    const detail = [
      typeof o.precision === "string" && o.precision.trim() ? o.precision.trim() : null,
      typeof o.preparation === "string" && o.preparation.trim() ? o.preparation.trim() : null,
      o.optional === true ? "facultatif" : null,
    ]
      .filter(Boolean)
      .join(", ");
    const label = detail ? `${name} (${detail})` : name;
    return amount ? `${label} — ${amount}` : label;
  };

  if (Array.isArray(raw)) {
    return raw.map(asLine).filter((l): l is string => l !== null);
  }
  if (raw && typeof raw === "object") {
    const items = (raw as Record<string, unknown>).items;
    if (Array.isArray(items)) {
      return items.map(asLine).filter((l): l is string => l !== null);
    }
    return Object.entries(raw as Record<string, unknown>)
      .map(([k, v]) => (v == null || v === "" ? k : `${k} — ${String(v)}`))
      .filter(Boolean);
  }
  return [];
}

/* ── Clés de cache ─────────────────────────────────────────────────────────── */

const MEALS = ["admin", "meals"] as const;
/* Sous `MEALS` : invalider `MEALS` relit la liste et la fiche ouverte. */
const MEAL_LIST = [...MEALS, "list"] as const;
const mealKey = (id: string) => [...MEALS, "detail", id] as const;
const MENUS = ["admin", "labsfood-menus"] as const;
const WEEKS = ["admin", "menu-weeks"] as const;

/* ── Plats Lab's Food ──────────────────────────────────────────────────────── */

/**
 * `GET /admin/meals?view=list` — toute la bibliothèque, sans pagination ni
 * recette. La fiche complète d'un plat se lit avec `useMeal`.
 *
 * `enabled: false` garde la requête en sommeil sans changer sa clé : la
 * palette de recherche s'en sert pour ne charger ses sources qu'à l'ouverture,
 * tout en partageant le cache des écrans.
 */
export function useMeals({ enabled }: { enabled?: boolean } = {}) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: MEAL_LIST,
    queryFn: async () =>
      unwrapList<MealRow>(await apiFetch<unknown>("/admin/meals?view=list"), "meals"),
    enabled: enabled ?? true,
  });
}

/** `GET /admin/meals/{id}` — un plat avec sa recette. En sommeil sans `id`. */
export function useMeal(
  id: string | null | undefined,
  { refetchOnMount }: { refetchOnMount?: "always" } = {},
) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: mealKey(id ?? ""),
    refetchOnMount,
    queryFn: () => apiFetch<Meal>(`/admin/meals/${id}`),
    enabled: Boolean(id),
  });
}

/**
 * Range dans le cache le plat que l'API vient de rendre, au lieu de relire toute
 * la bibliothèque après chaque enregistrement.
 */
async function storeMeal(qc: QueryClient, meal: Meal) {
  // Une relecture partie avant l'enregistrement ne doit pas remettre l'ancien plat.
  await qc.cancelQueries({ queryKey: mealKey(meal.id) });
  qc.setQueryData(mealKey(meal.id), meal);
  await storeRows(qc, (rows) =>
    rows.some((m) => m.id === meal.id)
      ? rows.map((m) => (m.id === meal.id ? meal : m))
      : [meal, ...rows], // l'API range du plus récent au plus ancien
  );
}

async function storeRows(qc: QueryClient, change: (rows: MealRow[]) => MealRow[]) {
  if (!qc.getQueryData(MEAL_LIST)) {
    // Pas de liste en mémoire : une lecture en cours, s'il y en a une, repart.
    await qc.invalidateQueries({ queryKey: MEAL_LIST });
    return;
  }
  await qc.cancelQueries({ queryKey: MEAL_LIST });
  qc.setQueryData<MealRow[]>(MEAL_LIST, (rows) => rows && change(rows));
}

/** Une écriture sur un seul plat : la liste se corrige en mémoire, les menus se relisent. */
function useMealMutation<TInput, TOut>(
  run: (apiFetch: ReturnType<typeof useApiFetch>, input: TInput) => Promise<TOut>,
  store: (qc: QueryClient, out: TOut, input: TInput) => Promise<void>,
) {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TInput) => run(apiFetch, input),
    onSuccess: (out, input) => {
      void store(qc, out, input);
      for (const key of [MENUS, WEEKS]) qc.invalidateQueries({ queryKey: key });
    },
  });
}

function useCatalogMutation<TInput, TOut>(
  run: (apiFetch: ReturnType<typeof useApiFetch>, input: TInput) => Promise<TOut>,
  keys: readonly (readonly string[])[],
) {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TInput) => run(apiFetch, input),
    onSuccess: () => {
      for (const key of keys) qc.invalidateQueries({ queryKey: key });
    },
  });
}

/** `POST /admin/meals` */
export function useCreateMeal() {
  return useMealMutation<MealInput, Meal>(
    (apiFetch, body) => apiFetch<Meal>("/admin/meals", { method: "POST", body }),
    storeMeal,
  );
}

/**
 * `PATCH /admin/meals/{id}`
 *
 * `409 OFFER_PENDING` : le plat est réservé à un batch cooker. Retirer l'offre
 * avant de le modifier — sinon on changerait sous ses yeux ce qu'il a accepté.
 */
export function useUpdateMeal() {
  return useMealMutation<{ id: string; patch: Partial<MealInput> }, Meal>(
    (apiFetch, { id, patch }) =>
      apiFetch<Meal>(`/admin/meals/${id}`, { method: "PATCH", body: patch }),
    storeMeal,
  );
}

/**
 * `DELETE /admin/meals/{id}`
 *
 * `409` si le plat a déjà été commandé : l'API refuse d'effacer une trace
 * comptable. Il faut l'archiver (`status: "archived"`) à la place.
 */
export function useDeleteMeal() {
  return useMealMutation<string, void>(
    (apiFetch, id) => apiFetch<void>(`/admin/meals/${id}`, { method: "DELETE" }),
    (qc, _, id) => storeRows(qc, (rows) => rows.filter((m) => m.id !== id)),
  );
}

/**
 * `POST /admin/meals/{id}/offer` — réserve le plat à un batch cooker.
 * `409 MEAL_IN_MENU` : le plat appartient à un menu Lab's Food ; c'est le menu
 * entier qui se propose, pas une de ses pièces.
 */
export function useOfferMeal() {
  return useCatalogMutation<{ id: string; chefProfileId: string }, unknown>(
    (apiFetch, { id, chefProfileId }) =>
      apiFetch<unknown>(`/admin/meals/${id}/offer`, {
        method: "POST",
        body: { chefProfileId },
      }),
    [MEALS],
  );
}

/** `DELETE /admin/meals/{id}/offer` */
export function useWithdrawMealOffer() {
  return useCatalogMutation<string, void>(
    (apiFetch, id) =>
      apiFetch<void>(`/admin/meals/${id}/offer`, { method: "DELETE" }),
    [MEALS],
  );
}

/**
 * Supprimer ou archiver plusieurs plats, ou plusieurs menus. Un refus (plat déjà
 * commandé, offre en cours) n'arrête pas les autres : il revient dans le bilan.
 */
export function useCatalogBatch(genre: "meals" | "menus") {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      items,
      geste,
    }: {
      items: { id: string; nom: string }[];
      geste: "supprimer" | "archiver";
    }) =>
      enLot(items, ({ id }) =>
        geste === "supprimer"
          ? apiFetch(`/admin/${genre}/${id}`, { method: "DELETE" })
          : apiFetch(`/admin/${genre}/${id}`, { method: "PATCH", body: { status: "archived" } }),
      ),
    onSettled: () => {
      for (const key of [MEALS, MENUS, WEEKS]) qc.invalidateQueries({ queryKey: key });
    },
  });
}

/* ── Menus Lab's Food ──────────────────────────────────────────────────────── */

/** `GET /admin/menus` */
export function useLabsFoodMenus({ enabled }: { enabled?: boolean } = {}) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: MENUS,
    queryFn: async () =>
      unwrapList<LabsFoodMenu>(await apiFetch<unknown>("/admin/menus"), "menus"),
    enabled: enabled ?? true,
  });
}

/** `POST /admin/menus` — `404` si un `dishIds` n'est pas un plat disponible. */
export function useCreateLabsFoodMenu() {
  return useCatalogMutation<LabsFoodMenuInput, LabsFoodMenu>(
    (apiFetch, body) =>
      apiFetch<LabsFoodMenu>("/admin/menus", { method: "POST", body }),
    [MENUS, MEALS],
  );
}

/** `PATCH /admin/menus/{id}` — `409 OFFER_PENDING` comme pour un plat. */
export function useUpdateLabsFoodMenu() {
  return useCatalogMutation<
    { id: string; patch: Partial<LabsFoodMenuInput> },
    LabsFoodMenu
  >(
    (apiFetch, { id, patch }) =>
      apiFetch<LabsFoodMenu>(`/admin/menus/${id}`, { method: "PATCH", body: patch }),
    [MENUS, MEALS],
  );
}

/** `DELETE /admin/menus/{id}` */
export function useDeleteLabsFoodMenu() {
  return useCatalogMutation<string, void>(
    (apiFetch, id) => apiFetch<void>(`/admin/menus/${id}`, { method: "DELETE" }),
    [MENUS, MEALS],
  );
}

/** `POST /admin/menus/{id}/offer` */
export function useOfferLabsFoodMenu() {
  return useCatalogMutation<{ id: string; chefProfileId: string }, unknown>(
    (apiFetch, { id, chefProfileId }) =>
      apiFetch<unknown>(`/admin/menus/${id}/offer`, {
        method: "POST",
        body: { chefProfileId },
      }),
    [MENUS],
  );
}

/** `DELETE /admin/menus/{id}/offer` */
export function useWithdrawLabsFoodMenuOffer() {
  return useCatalogMutation<string, void>(
    (apiFetch, id) =>
      apiFetch<void>(`/admin/menus/${id}/offer`, { method: "DELETE" }),
    [MENUS],
  );
}

/* ── Semaines de menu ──────────────────────────────────────────────────────── */

/** `GET /admin/menu-weeks` */
export function useMenuWeeks() {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: WEEKS,
    queryFn: async () =>
      unwrapList<MenuWeek>(await apiFetch<unknown>("/admin/menu-weeks"), "weeks", "menuWeeks"),
  });
}

/** `POST /admin/menu-weeks` — `404` si un `mealIds` n'est pas un plat. */
export function useCreateMenuWeek() {
  return useCatalogMutation<MenuWeekInput, MenuWeek>(
    (apiFetch, body) =>
      apiFetch<MenuWeek>("/admin/menu-weeks", { method: "POST", body }),
    [WEEKS],
  );
}

/**
 * `PATCH /admin/menu-weeks/{id}` — arrivé le 16/10.
 *
 * Une semaine se corrigeait en la recomposant : l'API ne savait que créer.
 * Trois choses à savoir maintenant qu'elle sait modifier :
 *
 * - `mealIds` **remplace** la liste, il n'y ajoute pas. `{ mealIds: [] }` vide
 *   l'ardoise ;
 * - changer `year` ou `weekNumber` déplace la semaine, et `409 MENU_WEEK_EXISTS`
 *   si l'autre semaine a déjà son menu ;
 * - seuls des plats Lab's Food peuvent y figurer (`403 CONTENT_NOT_OWNED`).
 */
export function useUpdateMenuWeek() {
  return useCatalogMutation<
    { id: string; patch: Partial<MenuWeekInput> },
    MenuWeek
  >(
    (apiFetch, { id, patch }) =>
      apiFetch<MenuWeek>(`/admin/menu-weeks/${id}`, { method: "PATCH", body: patch }),
    [WEEKS, MEALS],
  );
}

/**
 * `DELETE /admin/menu-weeks/{id}` — définitif.
 *
 * Les plats restent au catalogue : seule leur place sur cette ardoise
 * disparaît.
 */
export function useDeleteMenuWeek() {
  return useCatalogMutation<string, void>(
    (apiFetch, id) =>
      apiFetch<void>(`/admin/menu-weeks/${id}`, { method: "DELETE" }),
    [WEEKS],
  );
}

/* ── Dates ISO d'une semaine ───────────────────────────────────────────────── */

/**
 * Le lundi et le dimanche d'une semaine ISO. L'API ne renvoie que l'année et
 * le numéro ; la console affiche des dates, elle les calcule donc elle-même.
 */
export function isoWeekRange(year: number, week: number): { start: Date; end: Date } {
  // Le 4 janvier appartient toujours à la semaine 1 (ISO 8601).
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const dayOfWeek = jan4.getUTCDay() || 7; // dimanche = 7
  const week1Monday = new Date(jan4);
  week1Monday.setUTCDate(jan4.getUTCDate() - dayOfWeek + 1);

  const start = new Date(week1Monday);
  start.setUTCDate(week1Monday.getUTCDate() + (week - 1) * 7);
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);
  return { start, end };
}

/** La semaine ISO d'aujourd'hui — sert à repérer la semaine en cours. */
export function currentIsoWeek(): { year: number; week: number } {
  const now = aParis();
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayOfWeek = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayOfWeek); // le jeudi de la semaine
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return { year: d.getUTCFullYear(), week };
}

/* ── La liste commune d'ingrédients (module Recettes §4.10) ────────────────── */

const INGREDIENTS = ["admin", "ingredients"] as const;

/**
 * Les écritures qui reportent dans les recettes (une transaction par plat,
 * des e-mails en ligne) peuvent durer des minutes : on n'abandonne pas à
 * 15 s, sinon l'admin ne verrait jamais le bilan ni le moyen de relancer.
 */
const LONG_WRITE_MS = 10 * 60 * 1000;

/**
 * BLK-33 : faut-il rappeler à l'admin de construire ou de relire la liste ?
 * `empty` (première liste à faire), `never_reviewed`, `new_season` (une saison a
 * commencé — 1er mars, juin, septembre, décembre — depuis la dernière relecture).
 */
export interface IngredientSeasonReview {
  season: "winter" | "spring" | "summer" | "autumn";
  seasonStartsAt: string;
  reviewedAt: string | null;
  due: boolean;
  reason: "empty" | "never_reviewed" | "new_season" | null;
}

/** `GET /admin/ingredients` — par nom, cinquante par page, filtres compris, rappel de saison en plus. */
export function useCatalogIngredients(filters: IngredientFilters, page: number, enabled = true) {
  const apiFetch = useApiFetch();
  const qs = new URLSearchParams({ limit: "50", page: String(page) });
  const q = filters.search.trim();
  if (q) qs.set("search", q);
  if (filters.status) qs.set("status", filters.status);
  if (filters.aisle) qs.set("aisle", filters.aisle);
  if (filters.incomplete) qs.set("incomplete", "true");
  if (filters.reviewed) qs.set("reviewed", filters.reviewed === "yes" ? "true" : "false");
  if (filters.carryPending) qs.set("carryPending", "true");
  return useQuery({
    enabled,
    queryKey: [...INGREDIENTS, qs.toString()],
    queryFn: () =>
      apiFetch<{
        data: CatalogIngredient[];
        meta: PageMeta;
        seasonReview?: IngredientSeasonReview;
      }>(`/admin/ingredients?${qs.toString()}`),
  });
}

/**
 * `POST /admin/ingredients/season-review` — l'admin confirme que la liste
 * convient à la saison : le rappel s'efface jusqu'à la suivante. Tracé.
 */
export function useMarkIngredientSeasonReviewed() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch<IngredientSeasonReview>("/admin/ingredients/season-review", {
        method: "POST",
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: INGREDIENTS }),
  });
}

/** `GET /ingredients?search=` — les suggestions d'un formulaire, dès deux lettres. */
export function useIngredientSearch(term: string) {
  const apiFetch = useApiFetch();
  const q = term.trim();
  return useQuery({
    queryKey: ["ingredients", q.toLowerCase()],
    queryFn: () =>
      apiFetch<CatalogIngredient[]>(`/ingredients?search=${encodeURIComponent(q)}`),
    enabled: q.length >= 2,
    staleTime: 5 * 60 * 1000,
  });
}

/** Une entrée de la liste dont le nom est déjà pris : `409 INGREDIENT_ALREADY_LISTED`. */
export function alreadyListed(error: unknown): { id: string; name: string } | null {
  if (!(error instanceof ApiError) || error.status !== 409) return null;
  const b = error.body as { code?: string; ingredient?: { id?: string; name?: string } } | null;
  if (b?.code !== "INGREDIENT_ALREADY_LISTED" || !b.ingredient?.id) return null;
  return { id: b.ingredient.id, name: b.ingredient.name ?? "" };
}

function useIngredientMutation<TInput, TOut>(
  run: (apiFetch: ReturnType<typeof useApiFetch>, input: TInput) => Promise<TOut>,
) {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TInput) => run(apiFetch, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: INGREDIENTS });
      qc.invalidateQueries({ queryKey: ["ingredients"] });
      // Le report réécrit des recettes Lab's Food : leurs allergènes ont pu changer.
      qc.invalidateQueries({ queryKey: MEALS });
    },
  });
}

/** `POST /admin/ingredients` — 409 si le nom existe déjà, quelle que soit la casse. Rend l'entrée, sans report. */
export function useCreateCatalogIngredient() {
  return useIngredientMutation<CatalogIngredientInput, CatalogIngredient>((apiFetch, body) =>
    apiFetch<CatalogIngredient>("/admin/ingredients", { method: "POST", body }),
  );
}

/**
 * `PATCH /admin/ingredients/{id}` — les recettes qui relient l'ingrédient sont
 * reclassées par l'API ; `propagation` en donne le bilan (`null` : rien à reporter).
 */
/** Combien de fiches communes sont incomplètes (sans rayon, ou allergènes non renseignés). */
export function useIncompleteIngredientCount() {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...INGREDIENTS, "incomplete-count"],
    queryFn: async () =>
      (
        await apiFetch<{ meta: PageMeta }>(
          "/admin/ingredients?limit=1&page=1&incomplete=true",
        )
      ).meta.total,
  });
}

/** Ce qu'un appel de `POST /admin/ingredients/complete-with-ai` a complété. */
export interface AiCompletion {
  completed: number;
  failed: { id: string; name: string; message: string }[];
  remaining: number;
  costMicroEur: number;
}

/**
 * `POST /admin/ingredients/complete-with-ai` — l'IA remplit les champs vides
 * (rayon, allergènes ou « aucun », régimes) de 20 fiches incomplètes au plus ;
 * jamais un champ déjà saisi. Rappeler tant que `remaining` reste au-dessus de 0.
 */
export function useCompleteIngredientsWithAi() {
  return useIngredientMutation<void, AiCompletion>((apiFetch) =>
    apiFetch<AiCompletion>("/admin/ingredients/complete-with-ai", {
      method: "POST",
      timeoutMs: LONG_WRITE_MS,
    }),
  );
}

export function useUpdateCatalogIngredient() {
  return useIngredientMutation<{ id: string; patch: CatalogIngredientInput }, IngredientWrite>(
    (apiFetch, { id, patch }) =>
      apiFetch<IngredientWrite>(`/admin/ingredients/${id}`, { method: "PATCH", body: patch, timeoutMs: LONG_WRITE_MS }),
  );
}

/** `GET /admin/ingredients/{id}/impact` — à lire avant d'enregistrer allergènes, régimes ou mois. */
export function useIngredientImpact() {
  const apiFetch = useApiFetch();
  return useMutation({
    mutationFn: (id: string) => apiFetch<IngredientImpact>(`/admin/ingredients/${id}/impact`),
  });
}

/** Une recette qui relie l'ingrédient (`GET /admin/ingredients/{id}/dishes`). */
export interface IngredientDish {
  id: string;
  name: string;
  /** `null` : une recette Lab's Food. */
  chef: { id: string; displayName: string } | null;
  status: string;
  allergensVerifiedAt: string | null;
}

/** `GET /admin/ingredients/{id}/dishes` — les 200 premières, `total` donne le compte entier. */
export function useIngredientDishes(id: string, enabled: boolean) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...INGREDIENTS, "dishes", id],
    enabled,
    queryFn: () => apiFetch<{ data: IngredientDish[]; total: number }>(`/admin/ingredients/${id}/dishes`),
  });
}

/** `POST /admin/ingredients/{id}/review` */
export function useReviewIngredient() {
  return useIngredientMutation<string, CatalogIngredient>((apiFetch, id) =>
    apiFetch<CatalogIngredient>(`/admin/ingredients/${id}/review`, { method: "POST" }),
  );
}

/** `POST /admin/ingredients/{id}/validate` — 409 `INGREDIENT_ALREADY_LISTED` : fusionner à la place. */
export function useValidateIngredient() {
  return useIngredientMutation<string, IngredientWrite>((apiFetch, id) =>
    apiFetch<IngredientWrite>(`/admin/ingredients/${id}/validate`, { method: "POST", timeoutMs: LONG_WRITE_MS }),
  );
}

/** `POST /admin/ingredients/{id}/merge` — la cible : une entrée commune active. */
export function useMergeIngredient() {
  return useIngredientMutation<{ id: string; intoId: string }, IngredientWrite>(
    (apiFetch, { id, intoId }) =>
      apiFetch<IngredientWrite>(`/admin/ingredients/${id}/merge`, {
        method: "POST",
        body: { intoId },
        timeoutMs: LONG_WRITE_MS,
      }),
  );
}

/** `POST /admin/ingredients/{id}/propagate` — rejoue le report ; idempotent. */
export function usePropagateIngredient() {
  return useIngredientMutation<string, Propagation>((apiFetch, id) =>
    apiFetch<Propagation>(`/admin/ingredients/${id}/propagate`, { method: "POST", timeoutMs: LONG_WRITE_MS }),
  );
}

/** `POST /admin/ingredients/import` — sans `confirm`, simule seulement. */
export function useImportIngredients() {
  return useIngredientMutation<{ csv: string; confirm?: boolean }, ImportReport>(
    (apiFetch, body) =>
      apiFetch<ImportReport>("/admin/ingredients/import", {
        method: "POST",
        body,
        // Seule la confirmation écrit longtemps ; la simulation reste courte.
        timeoutMs: body.confirm ? LONG_WRITE_MS : undefined,
      }),
  );
}
