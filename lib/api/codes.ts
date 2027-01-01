"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiFetch } from "./client";
import type { ChefTier } from "./chefs";
import type { Paginated } from "./types";
import type { Schemas } from "./schema.gen";

/* ─────────────────────────────────────────────────────────────────────────────
   Codes promo, parrainage et cartes cadeaux (MajorD, 23/12/2026).

   Taux en points de base (500 = 5 %), montants en centimes. Rien n'est calculé
   ici : réductions, HT et « qui gagne quoi » viennent de l'API.
   ───────────────────────────────────────────────────────────────────────────── */

const CLE = ["admin", "codes"] as const;

/** Une liste ne montre jamais plus de cinq éléments à la fois. */
export const PAR_PAGE = 5;

export type PromoKind = "percent" | "amount" | "commission";
export type PromoAudience = "new_clients" | "all_clients" | "new_chefs";
export type PromoState = "scheduled" | "active" | "ended";

export interface PromoCode {
  id: string;
  code: string;
  kind: PromoKind;
  /** Points de base (`percent`, `commission`) ou centimes (`amount`). */
  value: number;
  minOrderCents: number | null;
  /** `AAAA-MM-JJ`, les deux jours compris. */
  startsOn: string;
  endsOn: string;
  maxUses: number;
  maxPerPerson: number | null;
  audience: PromoAudience;
  city: string | null;
  chef: { id: string; displayName: string } | null;
  state: PromoState;
  stoppedAt: string | null;
  usedCount: number;
  newcomers: number;
  costHtCents: number;
  /** `null` pour les batch cookers : c'est une part de commission, sans TVA. */
  costTtcCents: number | null;
}

export type PromoCodePatch = Schemas["UpdatePromoCodeDto"];

export interface NewPromoCode extends PromoCodePatch {
  code: string;
  kind: PromoKind;
  value: number;
  startsOn: string;
  endsOn: string;
  maxUses: number;
  audience: PromoAudience;
}

export interface PromoStats {
  since: string;
  codesUsed: number;
  newClients: number;
  newChefs: number;
  costHtCents: number;
}

/** Centimes non arrondis : on arrondit après avoir multiplié par le nombre de sessions. */
export interface TierGains {
  /** `null` : la grille des paliers est éteinte, une seule commission pour tous. */
  tier: ChefTier | null;
  commissionBps: number;
  clientSavesCents: number;
  chefNetCents: number;
  commissionCents: number;
  reductionHtCents: number;
  feesCents: number;
  leftCents: number;
}

export interface PromoGains {
  sessionTtcCents: number;
  vatRateBps: number;
  tiers: TierGains[];
}

export type ReferralTarget = "clientReferee" | "clientSponsor" | "chefReferee" | "chefSponsor";

export type ReferralPeriod = Schemas["ReferralPeriodDto"];

export type ReferralRates = Schemas["ReferralRatesDto"];

export interface ReferralRatesView extends ReferralRates {
  current: Record<ReferralTarget, ReferralPeriod | null>;
}

export interface ReferralReduction {
  bps: number;
  /** `null` tant que la réduction n'a pas servi, ou sur une commission. */
  amountTtcCents: number | null;
  amountHtCents: number | null;
}

export interface Referral {
  id: string;
  sponsor: { name: string; role: string };
  referee: { name: string; role: string };
  sessionAt: string | null;
  refereeReduction: ReferralReduction;
  sponsorReduction: ReferralReduction;
  status: "pending" | "settled";
  createdAt: string;
}

export type GiftCardState = "active" | "expiring" | "used" | "expired" | "refunded";

export interface GiftCard {
  id: string;
  last4: string;
  buyerName: string | null;
  recipientName: string;
  recipientEmail: string;
  amountCents: number;
  amountHtCents: number;
  vatRateBps: number;
  balanceCents: number;
  issuedByTeam: boolean;
  sendOn: string | null;
  sentAt: string | null;
  expiresAt: string | null;
  state: GiftCardState;
  refundable: boolean;
  createdAt: string;
}

export type NewGiftCard = Schemas["IssueGiftCardDto"];

export interface GiftCardStats {
  sold: { count: number; amountTtcCents: number };
  toServe: { count: number; balanceCents: number };
  expiring: { count: number; balanceCents: number };
}

function useListe<T>(chemin: string, cle: string, page: number) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, cle, page],
    queryFn: () => apiFetch<Paginated<T>>(`${chemin}?page=${page}&limit=${PAR_PAGE}`),
    placeholderData: keepPreviousData,
  });
}

/** Toute écriture relit la page Codes et les fiches client. */
function useEcriture<V, R = unknown>(envoyer: (api: ReturnType<typeof useApiFetch>, v: V) => Promise<R>) {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: V) => envoyer(apiFetch, v),
    onSuccess: () => qc.invalidateQueries({ queryKey: CLE }),
  });
}

/* ── Ce que le site propose ────────────────────────────────────────────────── */

/** Les trois interrupteurs, tous éteints par défaut (MajorD, 30/12). */
export type CodesOnline = Schemas["CodesOnlineDto"];

export function useCodesOnline() {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, "en-ligne"],
    queryFn: () => apiFetch<CodesOnline>("/admin/settings/codes-online"),
  });
}

export const useSaveCodesOnline = () =>
  useEcriture((api, body: CodesOnline) =>
    api<CodesOnline>("/admin/settings/codes-online", { method: "PUT", body }),
  );

/* ── Campagnes ─────────────────────────────────────────────────────────────── */

export const usePromoCodes = (page: number) =>
  useListe<PromoCode>("/admin/promo-codes", "promos", page);

export function usePromoStats() {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, "promos-chiffres"],
    queryFn: () => apiFetch<PromoStats>("/admin/promo-codes/stats"),
  });
}

/** Qui gagne quoi avec ce code ; en sommeil tant que la réduction n'est pas lisible. */
export function usePromoGains(kind: PromoKind, value: number | null) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, "gains", kind, value],
    queryFn: () => apiFetch<PromoGains>(`/admin/promo-codes/gains?kind=${kind}&value=${value}`),
    enabled: value !== null,
    placeholderData: keepPreviousData,
  });
}

export const useCreatePromoCode = () =>
  useEcriture((api, body: NewPromoCode) =>
    api<PromoCode>("/admin/promo-codes", { method: "POST", body }),
  );

export const useUpdatePromoCode = () =>
  useEcriture((api, { id, ...body }: PromoCodePatch & { id: string }) =>
    api<PromoCode>(`/admin/promo-codes/${id}`, { method: "PATCH", body }),
  );

export const useStopPromoCode = () =>
  useEcriture((api, id: string) =>
    api<PromoCode>(`/admin/promo-codes/${id}/stop`, { method: "POST" }),
  );

/** Déjà utilisé, le code quitte seulement la liste : ses réservations le gardent. */
export const useDeletePromoCode = () =>
  useEcriture((api, id: string) => api<void>(`/admin/promo-codes/${id}`, { method: "DELETE" }));

/* ── Parrainage ────────────────────────────────────────────────────────────── */

export const useReferrals = (page: number) =>
  useListe<Referral>("/admin/referrals", "parrainages", page);

export function useReferralRates() {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, "taux-parrainage"],
    queryFn: () => apiFetch<ReferralRatesView>("/admin/settings/referral-rates"),
  });
}

export const useSaveReferralRates = () =>
  useEcriture((api, body: ReferralRates) =>
    api<ReferralRatesView>("/admin/settings/referral-rates", { method: "PUT", body }),
  );

/* ── Cartes cadeaux ────────────────────────────────────────────────────────── */

export const useGiftCards = (page: number) =>
  useListe<GiftCard>("/admin/gift-cards", "cartes", page);

export function useGiftCardStats() {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, "cartes-chiffres"],
    queryFn: () => apiFetch<GiftCardStats>("/admin/gift-cards/stats"),
  });
}

export const useIssueGiftCard = () =>
  useEcriture((api, body: NewGiftCard) =>
    api<GiftCard>("/admin/gift-cards", { method: "POST", body }),
  );

export const useRefundGiftCard = () =>
  useEcriture((api, id: string) => api<void>(`/admin/gift-cards/${id}/refund`, { method: "POST" }));

/* ── Fiche client ──────────────────────────────────────────────────────────── */

export type DiscountSource = "campaign" | "referral_referee" | "referral_sponsor";

export interface ClientCodeBooking {
  id: string;
  startsAt: string;
  timeSlot: string | null;
  chefName: string;
  totalTtcCents: number;
  hasReduction: boolean;
}

export interface ClientCodes {
  attempts: { failures: number; blockedUntil: string | null };
  giftCards: { count: number; balanceCents: number; firstExpiresAt: string | null };
  lastReduction: {
    code: string | null;
    source: DiscountSource;
    kind: PromoKind;
    value: number;
    amountCents: number;
    createdAt: string;
    sessionAt: string;
  } | null;
  waiting: { source: DiscountSource; kind: PromoKind; value: number; code: string | null }[];
  /** Les réservations où un code peut encore s'appliquer : rien n'y est payé. */
  bookings: ClientCodeBooking[];
}

export interface CodePreview {
  type: "promo" | "gift";
  kind?: PromoKind;
  value?: number;
  /** Carte cadeau sans réservation : ce qu'il reste dessus. */
  balanceCents?: number;
  /** Présents avec une réservation seulement. */
  beforeTtcCents?: number;
  reductionCents?: number;
  totalTtcCents?: number;
  totalHtCents?: number;
  vatRateBps?: number;
  giftCents?: number;
  toPayCents?: number;
  afterTaxCreditCents?: number;
}

export type CodeToApply = Schemas["ApplyCodeDto"];

/** `id` est celui de la fiche client, pas du compte. */
export function useClientCodes(id: string) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, "client", id],
    queryFn: () => apiFetch<ClientCodes>(`/admin/clients/${id}/codes`),
  });
}

/** Ce que paierait le client. Rien n'est écrit, et un code faux ne compte pas comme un essai. */
export function usePreviewClientCode(id: string, demande: CodeToApply | null) {
  const apiFetch = useApiFetch();
  return useQuery({
    // Hors de `CLE` : appliquer le code ne doit pas relancer son propre aperçu.
    queryKey: ["admin", "codes-apercu", id, demande],
    queryFn: () =>
      apiFetch<CodePreview>(`/admin/clients/${id}/codes/preview`, {
        method: "POST",
        body: demande!,
      }),
    enabled: demande !== null,
    retry: false,
    gcTime: 0,
  });
}

export function useApplyClientCode(id: string) {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CodeToApply) =>
      apiFetch<ClientCodes>(`/admin/clients/${id}/codes`, { method: "POST", body }),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: CLE }),
        qc.invalidateQueries({ queryKey: ["admin", "bookings"] }),
        qc.invalidateQueries({ queryKey: ["clients", "overview", id] }),
      ]),
  });
}

export const useUnblockClientCodes = (id: string) =>
  useEcriture<void>((api) => api(`/admin/clients/${id}/codes/unblock`, { method: "POST" }));
