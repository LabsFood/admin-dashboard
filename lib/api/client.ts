"use client";

/* ─────────────────────────────────────────────────────────────────────────────
   Client bas niveau vers l'API Lab’s Food (NestJS).

   Toutes les routes protégées attendent `Authorization: Bearer <token Clerk>`.
   Le backend valide le token de session Clerk via JWKS et détermine le rôle
   applicatif depuis Postgres (`users.role`).
   ───────────────────────────────────────────────────────────────────────────── */

import { useCallback } from "react";
import { useAuth } from "@clerk/nextjs";

import { texteRefus } from "./error-text";

// Résolue au build : les `NEXT_PUBLIC_*` sont inlinées par Next, elles ne sont
// PAS relues au runtime. On retombe donc sur le proxy same-origin `/lf-api`
// (rewrite dans `next.config.ts`) pour ne rien casser si la variable n'est pas
// fournie au `docker build`. `||` et non `??` : une valeur vide doit aussi
// déclencher le fallback.
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/lf-api";

/**
 * Erreur typée levée sur réponse non-2xx. `status` reflète le code HTTP ; `message` est
 * toujours une phrase à afficher, celui de l'API (en anglais) reste dans `body.message`.
 */
export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

interface ApiFetchOptions {
  token: string | null;
  method?: Method;
  body?: unknown;
  signal?: AbortSignal;
  /** Délai au-delà duquel on cesse d'attendre. 0 pour ne pas limiter. */
  timeoutMs?: number;
}

/**
 * Un appel sans délai maximum ne revient jamais quand le réseau se fige — et
 * un écran qui l'attend affiche son chargement pour toujours. C'est ce qui
 * bloquait la console au réveil d'un onglet resté longtemps inactif.
 */
const DEFAULT_TIMEOUT_MS = 15_000;

/**
 * Appel HTTP bas niveau. Injecte le Bearer token et le Content-Type, parse le
 * JSON, et lève une `ApiError` sur échec. Utilisé par les hooks react-query.
 */
export async function apiFetch<T>(
  path: string,
  { token, method = "GET", body, signal, timeoutMs = DEFAULT_TIMEOUT_MS }: ApiFetchOptions,
): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  // Le signal de l'appelant et notre minuterie, combinés : le premier des
  // deux qui se déclenche interrompt la requête.
  const minuterie = timeoutMs > 0 ? AbortSignal.timeout(timeoutMs) : null;
  const abandon =
    signal && minuterie
      ? AbortSignal.any([signal, minuterie])
      : (signal ?? minuterie ?? undefined);

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: abandon,
    });
  } catch (cause) {
    const expire =
      cause instanceof DOMException &&
      (cause.name === "TimeoutError" || minuterie?.aborted === true);
    throw new ApiError(
      0,
      expire
        ? "Le serveur n'a pas répondu à temps. Réessayez dans un instant."
        : "Le serveur ne répond pas. Vérifiez votre connexion, puis réessayez.",
      cause,
    );
  }

  const text = await res.text();
  const data = text ? safeJson(text) : null;

  if (!res.ok) {
    throw new ApiError(res.status, texteRefus(res.status, data), data);
  }

  return data as T;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * Retourne un `fetcher` lié au token de session Clerk courant.
 * À utiliser dans les `queryFn` / `mutationFn` de react-query.
 *
 * Hypothèse : le backend accepte le token de session Clerk par défaut. S'il
 * exige un JWT template nommé, remplacer `getToken()` par
 * `getToken({ template: "<nom>" })`.
 */
/**
 * Le jeton de session, sans attendre indéfiniment.
 *
 * `getToken()` attend Clerk, et Clerk peut ne jamais répondre (script bloqué,
 * rafraîchissement du jeton figé après un long sommeil de l'onglet). L'appel ne
 * partait alors jamais : pas de requête, pas d'erreur, l'écran de chargement
 * restait seul. Passé ce délai, on lève une erreur, et l'écran dit quoi faire.
 */
const TOKEN_TIMEOUT_MS = 10_000;

async function tokenOrTimeout(getToken: () => Promise<string | null>): Promise<string | null> {
  let minuterie: ReturnType<typeof setTimeout> | undefined;
  const expire = new Promise<never>((_, reject) => {
    minuterie = setTimeout(
      () => reject(new ApiError(0, "Votre session n'a pas pu être vérifiée à temps. Rechargez la page.")),
      TOKEN_TIMEOUT_MS,
    );
  });
  try {
    return await Promise.race([getToken(), expire]);
  } finally {
    clearTimeout(minuterie);
  }
}

export function useApiFetch() {
  const { getToken } = useAuth();

  return useCallback(
    async <T>(
      path: string,
      options: Omit<ApiFetchOptions, "token"> = {},
    ): Promise<T> => {
      const token = await tokenOrTimeout(getToken);
      return apiFetch<T>(path, { ...options, token });
    },
    [getToken],
  );
}

/**
 * Un fichier de l'API (un PDF), avec le token de session. Pour les documents que
 * l'API construit à la demande, sans lien signé.
 */
export function useApiBlob() {
  const { getToken } = useAuth();

  return useCallback(
    async (path: string): Promise<Blob> => {
      const token = await tokenOrTimeout(getToken);
      let res: Response;
      try {
        res = await fetch(`${BASE_URL}${path}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          signal: AbortSignal.timeout(30_000),
        });
      } catch (cause) {
        throw new ApiError(0, "Le serveur ne répond pas. Vérifiez votre connexion, puis réessayez.", cause);
      }
      if (!res.ok) {
        const data = safeJson(await res.text());
        throw new ApiError(res.status, texteRefus(res.status, data), data);
      }
      return res.blob();
    },
    [getToken],
  );
}
