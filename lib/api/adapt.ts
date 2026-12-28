import { shownEmail } from "@/lib/utils";
import type { AdminClientRow, ClientProfile, Role } from "./types";

/* ─────────────────────────────────────────────────────────────────────────────
   Adaptation `client_profiles` (API) → modèle d'affichage de la console.

   Une ligne de `GET /admin/clients` n'est pas un profil : c'est un **couple**
   `{ user, clientProfile }`, et `clientProfile` vaut `null` tant que la
   personne n'a pas enregistré ses goûts. La console lisait ces lignes comme
   des profils plats : l'identité s'affichait (elle est au premier niveau),
   mais l'`id` n'existait pas — chaque carte pointait vers `/clients/undefined`.
   C'est ce que les testeurs voyaient en ne pouvant « pas voir le profil d'un
   client ».

   On distingue donc les deux cas, au lieu de les confondre : un compte sans
   profil est un vrai compte, il s'affiche avec ce qu'on sait de lui et dit ce
   qui manque, plutôt que de promettre une fiche qui répondra 404.

   Depuis le 05/12/2026, plus de statut « Prospect », « VIP »… saisi à la
   main : chaque client montre ses sessions (nombre, dernière date), que l'API
   calcule à partir des réservations.
   ───────────────────────────────────────────────────────────────────────────── */

export interface ClientView {
  /** id du profil (`client_profiles.id`) — clé de route, `null` sans profil. */
  id: string | null;
  /** uuid `users.id`, le compte. */
  userId: string;
  name: string;
  email: string;
  phone: string | null;
  /** Rôle applicatif (`users.role`), source de vérité RBAC. */
  role: Role;
  dietaryPreferences: string[];
  /** Codes des 14 allergènes. Vides dans la liste : l'API ne les y envoie pas. */
  allergies: string[];
  customAllergies: string[];
  allergiesNone: boolean;
  allergiesDeclaredAt: string | null;
  healthConsentAt: string | null;
  dislikes: string[];
  favorites: string[];
  spiceLevel: number;
  kitchenNotes: string | null;
  /** Ville seule — colonne « Ville » de la liste. */
  city: string | null;
  /** Adresse complète formatée — affichée sur la fiche client. */
  address: string | null;
  /** Adultes + enfants, `null` si l'API ne renseigne ni l'un ni l'autre. */
  householdSize: number | null;
  /** Inscription : date du compte dans la liste, du profil sur la fiche. */
  createdAt: string | null;
  /** `false` quand la personne n'a pas encore enregistré ses goûts. */
  hasProfile: boolean;
  /** Photo de profil du compte, `null` quand il n'y en a pas. */
  avatarUrl: string | null;
  /** Réservations payées, passées ou à venir ; `null` si l'API ne l'a pas dit. */
  sessionsCount: number | null;
  /** Début de la dernière session, peut-être à venir. */
  lastSessionAt: string | null;
  /** Compte supprimé : archivé, en lecture seule (MajorD 08/12). */
  archived: boolean;
  /** Date de suppression du compte, `null` pour un compte actif. */
  deletedAt: string | null;
  /** Fin de la durée légale de conservation d'un compte archivé. */
  retentionUntil: string | null;
  /** Date du blocage du compte par l'équipe, `null` sinon. */
  blockedAt: string | null;
  blockedReason: string | null;
}

/**
 * Une ligne de liste — `{ user, clientProfile }` — vers le modèle d'affichage.
 * L'identité vient toujours du compte ; les goûts, du profil s'il existe.
 */
export function rowToClientView(row: AdminClientRow): ClientView {
  const vue = toClientView({
    ...(row.clientProfile ?? {
      id: "",
      userId: row.user.id,
      dietaryPreferences: [],
      allergies: [],
      dislikes: [],
      favorites: [],
      spiceLevel: 0,
      kitchenNotes: null,
    }),
    user: row.user,
    activity: row.activity,
  });
  return {
    ...vue,
    id: row.clientProfile?.id ?? null,
    userId: row.user.id,
    hasProfile: row.clientProfile !== null,
    avatarUrl: row.user.avatarUrl ?? null,
    createdAt: row.user.createdAt ?? vue.createdAt,
  };
}

export function toClientView(p: ClientProfile): ClientView {
  return {
    id: p.id || null,
    hasProfile: Boolean(p.id),
    avatarUrl: p.user?.avatarUrl ?? null,
    userId: p.userId,
    name: clientName(p),
    // Jamais l'adresse technique d'un compte archivé : la vraie, ou rien.
    email:
      (p.user?.deletedAt ? p.user.archivedEmail : shownEmail(p.user?.email)) ?? "",
    phone: p.user?.phone ?? null,
    role: p.user?.role ?? "client",
    dietaryPreferences: p.dietaryPreferences ?? [],
    allergies: p.allergies ?? [],
    customAllergies: p.customAllergies ?? [],
    allergiesNone: p.allergiesNone ?? false,
    allergiesDeclaredAt: p.allergiesDeclaredAt ?? null,
    healthConsentAt: p.healthConsentAt ?? null,
    dislikes: p.dislikes ?? [],
    favorites: p.favorites ?? [],
    spiceLevel: p.spiceLevel ?? 0,
    kitchenNotes: p.kitchenNotes ?? null,
    city: p.addressCity ?? null,
    address: formatAddress(p),
    householdSize: householdSize(p),
    createdAt: p.createdAt ?? null,
    sessionsCount: p.activity?.sessionsCount ?? null,
    lastSessionAt: p.activity?.lastSessionAt ?? null,
    archived: Boolean(p.user?.deletedAt),
    deletedAt: p.user?.deletedAt ?? null,
    retentionUntil: p.user?.retentionUntil ?? null,
    blockedAt: p.user?.blockedAt ?? null,
    blockedReason: p.user?.blockedReason ?? null,
  };
}

/** Le nom, sinon l'adresse ; « Client supprimé » pour un compte archivé sans nom. */
function clientName(p: ClientProfile): string {
  const name = p.user?.fullName?.trim();
  if (name) return name;
  if (p.user?.deletedAt) return p.user.archivedEmail ?? "Client supprimé";
  return shownEmail(p.user?.email) ?? "Client";
}

/** « 12 rue de Bepanda, 75002 Paris » — les parties absentes sont omises. */
function formatAddress(p: ClientProfile): string | null {
  const cityLine = [p.addressPostalCode, p.addressCity]
    .filter(Boolean)
    .join(" ");
  const parts = [p.addressStreet, cityLine].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : null;
}

/** `null` tant qu'aucune des deux composantes n'est renseignée (≠ foyer vide). */
function householdSize(p: ClientProfile): number | null {
  if (p.householdAdults == null && p.householdKids == null) return null;
  return (p.householdAdults ?? 0) + (p.householdKids ?? 0);
}
