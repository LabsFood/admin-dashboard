import { ApiError } from "./client";
import { codeConnu } from "./error-text";

/**
 * Le détail d'un `400` de validation, champ par champ.
 *
 * Depuis le 17/10 l'API renvoie, à côté du `message[]` historique, un tableau
 * `errors: [{ field, code, message }]` où `field` est le chemin dans le corps
 * envoyé (`meals.0.portions`) et `code` le nom de la règle (`min`, `isUuid`,
 * `whitelistValidation` pour un champ inconnu). Le `message` reste en anglais :
 * il sert au développement, pas à l'affichage — c'est au formulaire de
 * traduire à partir du `code`.
 *
 * Un formulaire s'en sert pour poser l'erreur **sous le bon champ** plutôt que
 * de montrer une ligne rouge en haut de page.
 */
export interface FieldError {
  field: string;
  code: string;
  message: string;
}

export function fieldErrors(error: unknown): FieldError[] {
  if (!(error instanceof ApiError)) return [];
  const body = error.body;
  if (!body || typeof body !== "object") return [];
  const list = (body as { errors?: unknown }).errors;
  if (!Array.isArray(list)) return [];
  return list.flatMap((e) =>
    e && typeof e === "object" && typeof (e as FieldError).field === "string"
      ? [
          {
            field: String((e as FieldError).field),
            code: String((e as FieldError).code ?? ""),
            message: String((e as FieldError).message ?? ""),
          },
        ]
      : [],
  );
}

/** L'erreur d'un champ précis, s'il y en a une. */
export const errorFor = (error: unknown, field: string) =>
  fieldErrors(error).find((e) => e.field === field) ?? null;

/** Traduit une erreur d'API en message actionnable pour l'admin. */
export function adminErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return error instanceof Error ? error.message : "L'action n'a pas abouti.";
  }
  // Un refus de validation nomme ses champs depuis le 17/10 : on les cite.
  if (error.status === 400 && !codeConnu(error.body)) {
    const champs = [...new Set(fieldErrors(error).map((e) => e.field))];
    if (champs.length === 1) return `Une information n'est pas acceptée : le champ « ${champs[0]} ».`;
    if (champs.length > 1) return `Des informations ne sont pas acceptées : ${champs.join(", ")}.`;
  }
  return error.message;
}
