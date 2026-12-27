"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiFetch } from "./client";
import { centimes } from "./money";

/* ─────────────────────────────────────────────────────────────────────────────
   Les réservations — `GET /admin/bookings`.

   Le 16/10 l'API a remplacé `GET /bookings`, qui rendait toute la base d'un
   bloc, sans pagination ni filtre. La nouvelle route est paginée (100 lignes
   au plus) et filtrable par client, par batch cooker, par statut et par
   dates. L'ancienne a été **supprimée le 17/10** : elle répond 404.

   Rectification : nous avions écrit que `GET /bookings` était appelable par
   n'importe quel compte connecté (BLK-14). Le backend a vérifié — elle était
   réservée aux admins depuis le 23/09. Seul BLK-22 était fondé : ni filtre,
   ni pagination.

   Conséquence utile : l'onglet « Ses prestations » d'une fiche de batch cooker
   n'a plus à trier la base côté navigateur — `?chefId=` suffit.

   Le cycle de vie, commun aux trois points de vue :

     pending ──(paiement)──> confirmed ──> shopping ──> cooking ──> delivered
                                                                        │
                                                                   completed

   La console peut poser **n'importe quel** statut, y compris `disputed`, et
   chaque écriture est auditée : c'est l'outil du support, pas un raccourci.
   ───────────────────────────────────────────────────────────────────────────── */

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "shopping"
  | "cooking"
  | "delivered"
  | "completed"
  | "cancelled"
  | "disputed";

export interface BookingMeal {
  mealId: string;
  name?: string | null;
  portions: number;
  /** Recettes lot 3 : la version figée quand le menu a été écrit. */
  recipeVersion?: number | null;
  /** Lot 3 : les allergènes du plat à ce moment-là. `null` : pas encore figés. */
  allergensSnapshot?: string[] | null;
  pinnedAt?: string | null;
}

export interface ShoppingItem {
  id?: string;
  /** Rayon, tel que l'API le stocke : un identifiant, pas un libellé. */
  aisle: string | null;
  name: string;
  quantity: string | null;
}

export interface ShoppingList {
  id: string;
  bookingId?: string;
  generatedAt: string | null;
  items: ShoppingItem[];
}

export interface Booking {
  id: string;
  reference: string | null;
  status: BookingStatus;
  startsAt: string;
  endsAt: string;
  bookingDate?: string | null;
  /** « 09:00-12:00 », calculé par l'API dans le bon fuseau. */
  timeSlot?: string | null;
  persons?: number | null;
  addressLine?: string | null;
  city?: string | null;
  notes?: string | null;
  shoppingByClient?: boolean | null;
  /** Centimes — la prestation seule, sans les courses. */
  priceCents: number;
  /**
   * Le frais de courses, séparé depuis le 17/10.
   *
   * Il ne s'applique que si l'offre inclut les courses **et** que le client ne
   * les fait pas lui-même (`shoppingByClient: false`). Il ouvre droit au
   * crédit d'impôt et entre dans l'assiette de la commission : il se montre
   * donc sur sa propre ligne, jamais fondu dans le prix.
   */
  shoppingFeeCents?: number | null;
  /** Les suppléments, à part du prix de la formule : personnes, plats et portions en plus. */
  extraPersonsCents?: number | null;
  extraMealsCents?: number | null;
  extraPortionsCents?: number | null;
  /** Recettes lot 4 : « Courses faites », et le total du ticket si le batch cooker l'a saisi. */
  groceriesValidatedAt?: string | null;
  groceriesAmountCents?: number | null;
  /** Fiche seulement : quand chaque rappel de la liste est parti (dans l'application). */
  shoppingReminders?: {
    chefSendAt: string | null;
    clientAnswerAt: string | null;
    clientFrozenAt: string | null;
    chefGroceriesAt: string | null;
  };
  /** Ce que paie le client : prestation + courses. */
  amountTtc: number;
  amountAfterTax: number;
  currency: string;
  arrivedAt?: string | null;
  createdAt?: string;
  mealsCount?: number | null;
  client?: {
    id: string;
    name: string | null;
    avatarUrl?: string | null;
    /** Le client a supprimé son compte : il est archivé (MajorD 08/12). */
    archived?: boolean;
  } | null;
  chef?: { id: string; displayName: string | null } | null;
  serviceOffer?: { id: string; name: string | null } | null;
  formule?: { id: string; name: string | null } | null;
  paymentMethods?: string[] | null;
  paidCents?: number | null;
  netCents?: number | null;
  commissionCents?: number | null;
  commissionEstimated?: boolean | null;
  meals?: BookingMeal[] | null;
  /** Recettes lot 1 : `verified` seulement quand plus rien n'est à vérifier à la main. */
  allergyCheck?: "verified" | "unverified";
  /** Les raisons, en codes : jamais l'allergie elle-même dans une liste. */
  allergyCheckReasons?: string[];
  /**
   * Fiche seulement : les plats qui contiennent un allergène du client. À remplacer,
   * sauf `acknowledged` : réservés en connaissance de cause (29/11).
   */
  allergyConflicts?: { mealId: string; allergens: string[]; acknowledged?: boolean }[];
  /** Lot 3 : à 72 h du début, les plats ne changent plus, sauf par la console (tracé). */
  menuFrozen?: boolean;
  frozenSince?: string;
  shoppingList?: ShoppingList | null;
  photos?: { id: string; url: string; caption?: string | null }[] | null;
  reschedule?: Reschedule | null;
  /** Liste : le report en attente, s'il y en a un (`kind` : ordinaire ou tardif). */
  pendingReschedule?: { status: string; kind: "standard" | "late"; expiresAt: string } | null;
  /** Détail : les reports, du plus récent au plus ancien, ceux de l'équipe compris. */
  rescheduleHistory?: Reschedule[];
  /** Détail : ce qui reste permis — un report ordinaire par partie, un tardif par prestation. */
  rescheduleAllowance?: { client: boolean; chef: boolean; late: boolean };
  /** Détail : les frais d'une annulation tardive (CGV art. 16), s'il y en a. */
  cancellationCharge?: CancellationCharge | null;
  /** CGV V1 : les cases cochées et la conclusion du contrat. */
  contract?: import("./contract").BookingContract;
  /** CGV V1 : la rétractation, quand le client l'a exercée ou peut encore le faire. */
  withdrawal?: import("./contract").BookingWithdrawal | null;
  /**
   * CGV V1 (décision du 19/11) : la demande de réservation — moyen choisi, carte
   * enregistrée, réponse du batch cooker sous 48 h, prélèvement après la session.
   * `null` pour une réservation de l'ancien modèle (« le paiement confirme »).
   */
  request?: BookingRequest | null;
  /** La série dont fait partie cette session (`weekday` 0 : lundi) ; `null` pour une ponctuelle. */
  series?: { id: string; everyWeeks: number; weekday: number } | null;
}

/** Pourquoi on déplace (17/12). */
export type RescheduleReason = "health" | "family" | "travel" | "other";

export const rescheduleReasonLabel: Record<RescheduleReason, string> = {
  health: "Santé",
  family: "Imprévu familial",
  travel: "Déplacement",
  other: "Autre",
};

export interface Reschedule {
  id: string;
  /** `admin` : l'équipe a déplacé la prestation elle-même, sans limite (17/12). */
  proposedBy: "client" | "chef" | "admin";
  from: string;
  to: string;
  status: "pending" | "accepted" | "declined" | "withdrawn" | "expired";
  /** `late` : à moins de 48 h du début (lot 2). */
  kind?: "standard" | "late";
  reason?: RescheduleReason | null;
  reasonNote?: string | null;
  expiresAt: string | null;
  decidedAt?: string | null;
  proposedAt?: string;
}

export const reasonLabel = (r: Pick<Reschedule, "reason" | "reasonNote">) =>
  !r.reason
    ? null
    : r.reason === "other" && r.reasonNote
      ? `Autre : ${r.reasonNote}`
      : rescheduleReasonLabel[r.reason];

/** Frais d'annulation tardive : montants figés à l'annulation. */
export interface CancellationCharge {
  id: string;
  status: "due" | "processing" | "paid" | "failed" | "waived";
  shareBps: number;
  baseCents: number;
  amountTtcCents: number;
  vatRateBps: number | null;
  amountHtCents: number;
  amountVatCents: number;
  cancelledAt: string;
  waivedAt: string | null;
  holdUntil: string | null;
  claimedReason?: string | null;
  waivedReason?: string | null;
}

/** `GET /admin/bookings/{id}/cancellation-terms` : ce que le client devrait s'il annulait maintenant. */
export interface CancellationTerms {
  charge: boolean;
  reason: string | null;
  shareBps: number;
  amountTtcCents: number;
  vatRateBps: number | null;
  amountHtCents: number;
  amountVatCents: number;
  halfFrom: string;
  fullFrom: string;
  card: { brand: string | null; last4: string | null } | null;
}

export type BookingRequestState =
  | "awaiting_card"
  | "awaiting_chef"
  | "accepted"
  | "refused"
  | "expired";

export interface BookingRequest {
  paymentMethod: "cb" | "avance_immediate" | "cesu";
  state: BookingRequestState | null;
  card: { brand: string | null; last4: string } | null;
  requestedAt: string | null;
  acceptBy: string | null;
  acceptedAt: string | null;
  refusedAt: string | null;
  refusalReason: string | null;
  chargeAt: string | null;
  chargedAt: string | null;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
}

export interface BookingsQuery {
  page?: number;
  limit?: number;
  status?: BookingStatus;
  /** L'état de la demande (CGV V1) : `request.state`, filtré côté serveur. */
  request?: BookingRequestState;
  /** Recherche côté serveur : référence, client (nom ou e-mail), batch cooker, ville. 2 caractères au moins. */
  q?: string;
  /** Sur le début de la prestation, ISO. */
  from?: string;
  to?: string;
  clientId?: string;
  /** L'id de **page** du batch cooker (`chefProfileId`). */
  chefId?: string;
  /** Un report en attente (`pending`), ou en attente et tardif (`late`). */
  reschedule?: "pending" | "late";
  /** Par date de début ; les plus lointaines d'abord sans rien préciser. */
  order?: "asc" | "desc";
  /** Les sessions d’une série, ou les ponctuelles (27/12). */
  series?: "regular" | "single";
  enabled?: boolean;
}

const BOOKINGS = ["admin", "bookings"] as const;

function unwrap(res: unknown): { data: Booking[]; meta: PageMeta | null } {
  if (Array.isArray(res)) return { data: res as Booking[], meta: null };
  if (res && typeof res === "object") {
    const o = res as Record<string, unknown>;
    for (const k of ["data", "items", "bookings"]) {
      if (Array.isArray(o[k])) {
        return {
          data: o[k] as Booking[],
          meta: o.meta && typeof o.meta === "object" ? (o.meta as PageMeta) : null,
        };
      }
    }
  }
  return { data: [], meta: null };
}

/**
 * `GET /admin/bookings` — toutes les réservations, filtrées côté serveur.
 *
 * `enabled: false` laisse la requête en sommeil sans changer sa clé : un
 * onglet fermé n'a pas à interroger l'API.
 */
export function useBookings({ enabled, ...q }: BookingsQuery = {}) {
  const apiFetch = useApiFetch();

  const p = new URLSearchParams();
  if (q.page != null) p.set("page", String(q.page));
  if (q.limit != null) p.set("limit", String(q.limit));
  if (q.status) p.set("status", q.status);
  if (q.request) p.set("request", q.request);
  if (q.q && q.q.trim().length >= 2) p.set("q", q.q.trim());
  if (q.from) p.set("from", q.from);
  if (q.to) p.set("to", q.to);
  if (q.clientId) p.set("clientId", q.clientId);
  if (q.chefId) p.set("chefId", q.chefId);
  if (q.reschedule) p.set("reschedule", q.reschedule);
  if (q.order) p.set("order", q.order);
  if (q.series) p.set("series", q.series);
  const qs = p.toString();

  return useQuery({
    queryKey: [...BOOKINGS, q],
    queryFn: async () =>
      unwrap(await apiFetch<unknown>(`/admin/bookings${qs ? `?${qs}` : ""}`)),
    enabled: enabled ?? true,
    staleTime: 60_000,
  });
}

export interface BookingCounts {
  total: number;
  status: Record<BookingStatus, number>;
  request: Record<BookingRequestState, number>;
}

/** `GET /admin/bookings/counts` — combien par statut et par état de demande, sur toute la base. */
export function useBookingCounts({ enabled = true }: { enabled?: boolean } = {}) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...BOOKINGS, "counts"],
    queryFn: () => apiFetch<BookingCounts>("/admin/bookings/counts"),
    enabled,
    staleTime: 60_000,
  });
}

/** `GET /admin/bookings/{id}` — avec son client, ses plats et sa liste de courses. */
export function useBooking(id: string | undefined) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...BOOKINGS, "one", id],
    queryFn: () => apiFetch<Booking>(`/admin/bookings/${id}`),
    enabled: !!id,
    retry: false,
  });
}

export interface AdminBookingPatch {
  startsAt?: string;
  persons?: number;
  addressLine?: string;
  addressCity?: string;
  addressPostalCode?: string;
  notes?: string;
  shoppingByClient?: boolean;
  meals?: { mealId: string; portions?: number }[];
  /** N'importe quel statut, audité. `disputed` ouvre un litige. */
  status?: BookingStatus;
  priceCents?: number;
  amountTtc?: number;
  amountAfterTax?: number;
  /** Avec `cancelled` : à l'initiative de qui. `client` à moins de 48 h : ses frais s'appliquent. */
  cancelledOnBehalfOf?: "client" | "chef";
  /** Avec `cancelledOnBehalfOf: client` : raison sérieuse et légitime justifiée, frais levés. */
  cancellationFeeWaivedReason?: string;
  /** Avec un nouveau `startsAt` : le motif du report fait par l'équipe (17/12). */
  rescheduleReason?: RescheduleReason;
  rescheduleReasonNote?: string;
}

/**
 * `PATCH /admin/bookings/{id}` — l'outil du support.
 *
 * Il passe outre les règles des deux autres points de vue : n'importe quel
 * statut, les montants, l'horaire sans vérifier la disponibilité. Chaque
 * écriture est auditée — à n'utiliser que pour réparer, pas pour aller vite.
 */
export function useUpdateBooking() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: AdminBookingPatch }) =>
      apiFetch<Booking>(`/admin/bookings/${id}`, { method: "PATCH", body: patch }),
    onSuccess: (b) => {
      qc.setQueryData([...BOOKINGS, "one", b.id], b);
      qc.invalidateQueries({ queryKey: BOOKINGS });
    },
  });
}

/**
 * `POST /admin/bookings/{id}/shopping-list/regenerate`
 *
 * Recalcule la liste depuis les versions de recettes que la prestation
 * cuisine. **Les corrections du batch cooker sont conservées.** À utiliser
 * après un changement de plats ou de portions.
 */
export function useRegenerateShoppingList() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<ShoppingList>(`/admin/bookings/${id}/shopping-list/regenerate`, {
        method: "POST",
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: BOOKINGS }),
  });
}

/* ── La liste de courses d'une prestation ──────────────────────────────────── */

export interface MissionLine {
  name: string;
  qty: number;
  unit: string;
  /** `true` quand le batch cooker a corrigé ou ajouté la ligne. */
  edited?: boolean;
  /** Réponse du client : il l'a déjà. Rendue seulement si elle porte sur la dernière liste envoyée. */
  alreadyHave?: boolean;
  comment?: string | null;
  /** Facultative dans toutes les recettes qui la demandent (décision du 16/11). */
  optional?: true;
}

/** L'échange autour de la liste (Recettes §10.7), calculé par l'API. */
export type ShoppingListStatus =
  | "preparing"
  | "sent"
  | "update_sent"
  | "final_received"
  | "final_sent"
  | "frozen";

export const shoppingListStatusLabel: Record<ShoppingListStatus, string> = {
  preparing: "Pas encore envoyée au client",
  sent: "Envoyée, sans réponse du client",
  update_sent: "Mise à jour envoyée, sans nouvelle réponse du client",
  final_received: "Coches du client reçues",
  final_sent: "Version finale envoyée, liste figée",
  frozen: "Figée",
};

export interface MissionShoppingList {
  missionId: string;
  persons: number | null;
  generatedAt: string | null;
  groups: { aisle: string; lines: MissionLine[] }[];
  shoppingByClient?: boolean;
  /** Midi, heure de Paris, la veille de la prestation. */
  deadline?: string;
  status?: ShoppingListStatus;
  /** Nombre d'envois par le batch cooker. */
  version?: number;
  sentAt?: string | null;
  finalReceivedAt?: string | null;
}

/**
 * `GET /chef-missions/{id}/shopping-list` — lisible par le batch cooker, les
 * admins **et** le client.
 *
 * `GET /admin/bookings/{id}` ne rend pas la liste : c'est ici qu'elle vit,
 * groupée par rayon et mise à l'échelle des portions commandées. Les lignes
 * marquées `edited` sont les corrections du batch cooker.
 */
export function useBookingShoppingList(bookingId: string | undefined) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...BOOKINGS, bookingId, "shopping-list"],
    queryFn: () =>
      apiFetch<MissionShoppingList>(`/chef-missions/${bookingId}/shopping-list`),
    enabled: !!bookingId,
    retry: false,
  });
}

/* ── Lecture ───────────────────────────────────────────────────────────────── */

export const bookingStatusLabel: Record<BookingStatus, string> = {
  pending: "À régler",
  confirmed: "Confirmée",
  shopping: "Courses en cours",
  cooking: "En cuisine",
  // « Réalisée », pas « Livrée » : la session a eu lieu, rien n'est livré (29/11).
  delivered: "Réalisée",
  completed: "Terminée",
  cancelled: "Annulée",
  disputed: "En litige",
};

export const BOOKING_STATUSES = Object.keys(bookingStatusLabel) as BookingStatus[];

export const bookingStatusText = (code?: string | null) =>
  code ? (bookingStatusLabel[code as BookingStatus] ?? code) : "Statut inconnu";

export const REQUEST_LABEL: Record<BookingRequestState, string> = {
  awaiting_card: "Carte bancaire à enregistrer",
  awaiting_chef: "En attente du batch cooker",
  accepted: "Acceptée",
  refused: "Refusée",
  expired: "Sans réponse",
};

export const REQUEST_STATES = Object.keys(REQUEST_LABEL) as BookingRequestState[];

/** L'étiquette d'une réservation : l'état de sa demande tant qu'elle n'est pas acceptée. */
export function bookingLabel(b: { status: string; request?: BookingRequest | null }): string {
  const state = b.request?.state;
  if (state && state !== "accepted" && (b.status === "pending" || b.status === "cancelled")) {
    return REQUEST_LABEL[state];
  }
  return bookingStatusText(b.status);
}

/** Ce qui n'est pas encore de l'historique. */
export const BOOKING_ACTIVE: BookingStatus[] = [
  "pending",
  "confirmed",
  "shopping",
  "cooking",
  "delivered",
];

/** Les réservations en cours, sur toute la base. */
export const openBookings = (c: BookingCounts | undefined) =>
  BOOKING_ACTIVE.reduce((n, s) => n + (c?.status[s] ?? 0), 0);

export const isBookingOpen = (b: Booking) => BOOKING_ACTIVE.includes(b.status);

/**
 * Des centimes en euros lisibles, ou `null`.
 *
 * Les centimes toujours : 12,94 € ne se lit pas « 13 € » (cahier du 23/12).
 * `euros()` de `lib/utils` attend des euros et un nombre : tous les montants
 * de l'API sont en centimes et parfois absents. Le passage se fait ici, une
 * fois, plutôt que dans chaque écran.
 */
export const money = (cents?: number | null) =>
  cents == null || !Number.isFinite(cents) ? null : centimes(cents);

export const bookingPortions = (b: Booking) =>
  (b.meals ?? []).reduce((n, m) => n + (m.portions ?? 0), 0);

export const bookingMealNames = (b: Booking) =>
  (b.meals ?? []).map((m) => m.name).filter((n): n is string => Boolean(n));

/* ── Les suppléments d'une réservation ─────────────────────────────────────── */

/**
 * `GET` / `PUT /admin/settings/booking-supplements` — arrivé le 18/10.
 *
 * Une formule comprend un nombre de personnes ; au-delà, chaque convive se
 * facture, et chaque plat ajouté aussi. Ces trois nombres valent pour **tout
 * le réseau** : ils ne se règlent pas batch cooker par batch cooker, et c'est
 * `GET /service-offers/{id}/price` qui les applique au moment où un client
 * compose sa réservation.
 *
 * Ils ne touchent pas aux réservations déjà créées : celles-ci portent leurs
 * montants.
 */
export interface BookingSupplements {
  /** Personnes comprises dans le prix d'une formule. */
  includedPersons: number;
  /** Centimes, par personne au-delà. */
  extraPersonCents: number;
  /** Centimes, par plat ajouté. */
  extraMealCents: number;
  updatedAt?: string | null;
}

const SUPPLEMENTS = ["admin", "settings", "booking-supplements"] as const;

export function useBookingSupplements() {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: SUPPLEMENTS,
    queryFn: () => apiFetch<BookingSupplements>("/admin/settings/booking-supplements"),
    staleTime: 5 * 60 * 1000,
  });
}

export function useSetBookingSupplements() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Omit<BookingSupplements, "updatedAt">) =>
      apiFetch<BookingSupplements>("/admin/settings/booking-supplements", {
        method: "PUT",
        body,
      }),
    onSuccess: (s) => {
      qc.setQueryData(SUPPLEMENTS, s);
      qc.invalidateQueries({ queryKey: BOOKINGS });
    },
  });
}

/* ── Conservation (Recettes lot 3) ──────────────────────────────────────────── */

export interface EatBefore {
  /** `YYYY-MM-DD` : celle du batch cooker si posée, sinon celle proposée. */
  date: string | null;
  proposed: string | null;
  setByChef: boolean;
  setAt: string | null;
  fridgeDays: number | null;
  fridgeAlert: boolean;
}

export interface ConservationSheet {
  bookingId: string;
  startsAt: string;
  status: BookingStatus;
  fridgeAlertDays: number;
  dishes: { mealId: string; name: string; eatBefore: EatBefore }[];
  /** Chaque date posée : qui (nom et rôle, pour la console), quand, quelle valeur. */
  history?: {
    mealId: string;
    value: string | null;
    changedAt: string;
    changedBy: { id?: string | null; name?: string | null; role: "chef" | "admin" | null };
  }[];
}

/** `GET /chef-missions/{id}/conservation` — la console la lit à tout moment, avec l'historique. */
export function useBookingConservation(bookingId: string | undefined) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...BOOKINGS, bookingId, "conservation"],
    queryFn: () => apiFetch<ConservationSheet>(`/chef-missions/${bookingId}/conservation`),
    enabled: !!bookingId,
    retry: false,
  });
}

export interface FridgeAlert {
  days: number;
  updatedAt: string | null;
}

const FRIDGE_ALERT = ["admin", "settings", "fridge-alert"] as const;

/** `GET /admin/settings/fridge-alert` — 4 jours par défaut (BLK-31 encore ouvert). */
export function useFridgeAlert() {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: FRIDGE_ALERT,
    queryFn: () => apiFetch<FridgeAlert>("/admin/settings/fridge-alert"),
    staleTime: 5 * 60 * 1000,
  });
}

/** `PUT /admin/settings/fridge-alert` — de 1 à 14 jours, tracé. */
export function useSetFridgeAlert() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (days: number) =>
      apiFetch<FridgeAlert>("/admin/settings/fridge-alert", { method: "PUT", body: { days } }),
    onSuccess: (s) => {
      qc.setQueryData(FRIDGE_ALERT, s);
      qc.invalidateQueries({ queryKey: BOOKINGS });
    },
  });
}

/* ── Courses (Recettes lot 6) ───────────────────────────────────────────────── */

export interface GroceriesSetting {
  /** Le Budget Courses, le même pour tous (décision du 16/11) : l'empreinte, en centimes. */
  budgetMaxCents: number;
  /** Le forfait courses conseillé aux batch cookers, en centimes : un conseil, jamais un refus. */
  recommendedShoppingFeeMinCents: number;
  /** Le délai minimum entre le message avant les courses et son heure limite. */
  minCancelNoticeMinutes: number;
  /** « Le silence vaut confirmation » : éteint tant que le juridique ne l'a pas validé. */
  silenceConfirms: boolean;
  /** Les frais du versement instantané, à la charge du batch cooker. */
  instantPayoutFeeBps: number;
  instantPayoutFeeMinCents: number;
  updatedAt: string | null;
}

const GROCERIES = ["admin", "settings", "groceries"] as const;

/** `GET /admin/settings/groceries` — 100 € et 15 € par défaut. */
export function useGroceriesSetting() {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: GROCERIES,
    queryFn: () => apiFetch<GroceriesSetting>("/admin/settings/groceries"),
    staleTime: 5 * 60 * 1000,
  });
}

/** `PUT /admin/settings/groceries` — toutes les valeurs à chaque fois, tracé. */
export function useSetGroceriesSetting() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Omit<GroceriesSetting, "updatedAt">) =>
      apiFetch<GroceriesSetting>("/admin/settings/groceries", { method: "PUT", body }),
    onSuccess: (s) => qc.setQueryData(GROCERIES, s),
  });
}

/** Ce que coûterait au client une annulation maintenant : HT, taux et TTC de l'API. */
export function useAdminCancellationTerms(id: string, enabled: boolean) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...BOOKINGS, "cancellation-terms", id],
    queryFn: () => apiFetch<CancellationTerms>(`/admin/bookings/${id}/cancellation-terms`),
    enabled,
    staleTime: 0,
  });
}

export interface CancellationChargeRow extends CancellationCharge {
  booking: { id: string; reference: string | null };
}

/** `GET /admin/cancellation-charges?status=due` — les frais pas encore débités. */
export function useDueCancellationCharges({ refetchInterval }: { refetchInterval?: number } = {}) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...BOOKINGS, "frais-dus"],
    queryFn: () => apiFetch<CancellationChargeRow[]>("/admin/cancellation-charges?status=due"),
    refetchInterval,
  });
}

/** `POST /admin/cancellation-charges/{id}/waive` — lever des frais ; payés, ils sont remboursés. */
export function useWaiveCancellationCharge() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      apiFetch<CancellationCharge>(`/admin/cancellation-charges/${id}/waive`, {
        method: "POST",
        body: { reason },
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: BOOKINGS }),
  });
}
