/**
 * Le dernier compte dont `GET /me` a confirmé le rôle admin sur ce navigateur.
 *
 * Sert seulement à charger l'écran sans attendre la réponse de `/me`. Ce n'est
 * pas un droit d'accès : l'API vérifie le rôle à chaque appel, et le layout
 * retire l'écran dès que `/me` répond autre chose que « admin ».
 */
const CLE = "lf:admin-connu";

export function estAdminConnu(userId: string | null | undefined): boolean {
  if (!userId || typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(CLE) === userId;
  } catch {
    // Stockage bloqué : on attend `/me`, comme à la première visite.
    return false;
  }
}

export function retenirAdmin(userId: string, admin: boolean): void {
  try {
    if (admin) window.localStorage.setItem(CLE, userId);
    else window.localStorage.removeItem(CLE);
  } catch {
    // Rien à retenir.
  }
}
