import type { Problem } from "@/lib/api/catalog";
import { ApiError } from "@/lib/api/client";
import { adminErrorMessage } from "@/lib/api/errors";

/** Les cartes repliables du formulaire, pour ranger chaque alerte dans la sienne. */
export type SectionKey = "general" | "traits" | "allergens" | "recipe" | "classement" | "conservation";

/** La carte d'un point « Prête » de l'API, d'après son `code` puis son `field`. */
export function sectionOfProblem(p: Problem): SectionKey | null {
  if (p.code === "PHOTO_MISSING") return "general";
  if (p.code.startsWith("ALLERGENS_")) return "allergens";
  if (p.code.startsWith("INGREDIENT_") || p.code.startsWith("STEP_")) return "recipe";
  if (p.code === "DECLARED_DIET_NOT_ALLOWED" || p.code === "NO_COMMON_SEASON") return "classement";
  if (p.code === "FRIDGE_LONG") return "conservation";
  const f = p.field.replace(/\[\d+\].*$/, "");
  if (["name", "description", "country", "continent", "imageUrl"].includes(f)) return "general";
  if (["portions", "prepMinutes", "prepTime", "cookMinutes", "cookTime", "calories", "difficulty", "category", "dietaryTags", "customDiets"].includes(f))
    return "traits";
  if (["addedAllergens", "customAllergens"].includes(f)) return "allergens";
  if (f.startsWith("recipe.ingredients") || f.startsWith("recipe.steps") || f === "equipment")
    return "recipe";
  if (["declaredDiets", "profiles", "seasonsOverride"].includes(f)) return "classement";
  if (f.startsWith("recipe.reheating") || f.startsWith("recipe.storage")) return "conservation";
  return null;
}

/* ── Erreurs de l'API, ligne par ligne ─────────────────────────────────────── */

/** Les lignes que l'API a refusées : un motif par ligne, et les doublons. */
export interface LineIssues {
  rows: Record<number, string>;
  duplicates: Set<number>;
}

export const NO_ISSUES: LineIssues = { rows: {}, duplicates: new Set() };

export const errorCode = (error: unknown): string | undefined =>
  error instanceof ApiError && error.body && typeof error.body === "object"
    ? (error.body as { code?: string }).code
    : undefined;

const LINE_REFUSALS: Record<string, string> = {
  "This ingredient is not available to you":
    "Cet ingrédient n'est pas disponible pour une recette Lab's Food (un ingrédient privé d'un batch cooker est refusé). Choisissez une entrée de la liste commune.",
  "This ingredient was merged into another":
    "Cet ingrédient a été fusionné dans un autre : cherchez-le à nouveau.",
  "This ingredient is no longer available":
    "Cet ingrédient n'est plus actif dans la liste commune.",
  "The ingredient needs a name": "Donnez un nom à l'ingrédient.",
  "The unit is required": "Choisissez une unité.",
  "Unknown unit": "Unité inconnue.",
  "The quantity must be above zero": "La quantité doit être supérieure à 0.",
  'A "to taste" line has no quantity': "« Selon le goût » n'a pas de quantité.",
  "The quantity is required": "Indiquez une quantité.",
};

/** Le nom qu'un champ refusé porte à l'écran. */
const CHAMPS: Record<string, string> = {
  name: "le nom",
  portions: "les portions",
  description: "la description",
  allergens: "les allergènes",
  declaredDiets: "les régimes",
  imageUrl: "la photo",
  prepTime: "le temps de préparation",
  cookTime: "le temps de cuisson",
  "recipe.ingredients": "les ingrédients",
  "recipe.steps": "les étapes",
  "recipe.storage": "la conservation",
  "recipe.reheating": "le réchauffage",
};
const nomDuChamp = (field: string) => {
  const chemin = field.replace(/\[\d+\].*$/, "");
  return CHAMPS[chemin] ?? CHAMPS[chemin.split(".").slice(0, 2).join(".")] ?? "un champ de la fiche";
};

/** `recipe.ingredients[3].unit` → 3 ; `sent` fait le pont avec les lignes de l'écran. */
export function lineIssuesOf(error: unknown, sent: number[]): LineIssues {
  if (!(error instanceof ApiError) || error.status !== 422) return NO_ISSUES;
  const body = (error.body ?? {}) as { code?: string; lines?: unknown; errors?: unknown };
  const at = (i: number) => (Number.isInteger(i) ? sent[i] : undefined);
  const rows: Record<number, string> = {};
  const duplicates = new Set<number>();

  if (body.code === "DUPLICATE_INGREDIENT_LINE" && Array.isArray(body.lines)) {
    for (const group of body.lines) {
      if (!Array.isArray(group)) continue;
      for (const i of group) {
        const row = at(Number(i));
        if (row !== undefined) duplicates.add(row);
      }
    }
  } else if (body.code === "INGREDIENT_NOT_LINKED" && Array.isArray(body.lines)) {
    for (const i of body.lines) {
      const row = at(Number(i));
      if (row !== undefined) rows[row] = "Cette ligne n'est pas reliée à la liste commune.";
    }
  } else if (body.code === "VALIDATION_FAILED" && Array.isArray(body.errors)) {
    for (const e of body.errors) {
      const field = typeof e?.field === "string" ? e.field : "";
      const m = /^recipe\.ingredients\[(\d+)\]/.exec(field);
      if (!m) continue;
      const row = at(Number(m[1]));
      if (row === undefined) continue;
      const message = typeof e.message === "string" ? e.message : "";
      rows[row] = LINE_REFUSALS[message] ?? "Cette ligne n'est pas acceptée : vérifiez l'ingrédient, la quantité et l'unité.";
    }
  }
  return { rows, duplicates };
}

/** Le message d'un échec d'enregistrement, avec les cas propres aux recettes. */
export function saveErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const code = errorCode(error);
    if (error.status === 409 && code === "RECIPE_CONFLICT") {
      return "Cette recette a été modifiée entre-temps (un ingrédient de la liste commune a peut-être été mis à jour). Rechargez avant d'enregistrer.";
    }
    if (error.status === 422 && code === "DUPLICATE_INGREDIENT_LINE") {
      return "Le même ingrédient apparaît sur plusieurs lignes (surlignées) : même groupe, même précision. Précisez-les ou fusionnez-les.";
    }
    if (error.status === 422 && code === "VALIDATION_FAILED") {
      const list = (error.body as { errors?: { field?: string; message?: string }[] } | null)
        ?.errors;
      if (Array.isArray(list) && list.length > 0) {
        const onLines = list.some((e) => /^recipe\.ingredients\[\d+\]/.test(e?.field ?? ""));
        if (onLines) return "Certaines lignes sont refusées : le motif est sous chacune.";
        const champs = [...new Set(list.map((e) => nomDuChamp(e?.field ?? "")))];
        return `À compléter ou à corriger : ${champs.join(", ")}.`;
      }
    }
  }
  return adminErrorMessage(error);
}
