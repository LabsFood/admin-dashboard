"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiFetch } from "./client";
import type { UrssafDossier } from "./money";

/* ─────────────────────────────────────────────────────────────────────────────
   Suivi URSSAF (`/admin/urssaf/*`, LF-BackEnd).

   Où en est chaque client (inscription 010, autorisation 020), chaque demande de
   paiement (envoi 050, suivi 070) et chaque appel fait à l'URSSAF. Les actions
   sur un client (inscrire, relire, relancer, corriger son formulaire) sont ici ;
   celles sur une demande restent dans Transactions › Avance immédiate.
   ───────────────────────────────────────────────────────────────────────────── */

const CLE = ["admin", "urssaf"] as const;

export interface Montant {
  ttcCents: number;
  htCents: number;
  /** Le taux sous lequel la demande part à l'URSSAF, en points de base. */
  vatRateBps: number;
}

export interface DernierAppel {
  at: string;
  operation: string;
  httpStatus: number;
  outcome: "ok" | "failed";
  errorCode: string | null;
  errorMessage: string | null;
  durationMs: number;
}

export interface UrssafOverview {
  mode: string;
  callsApi: boolean;
  lastRunAt: string | null;
  nextRunAt: string | null;
  clients: { dossiers: number; registered: number; awaitingAcceptance: number };
  requests: { inProgress: number; amount: Montant };
  failedCallsLast24h: number;
}

export type EtatClient =
  | "form_missing"
  | "to_register"
  | "registration_failed"
  | "pending"
  | "active"
  | "blocked";

export interface UrssafClient {
  userId: string;
  name: string | null;
  state: EtatClient;
  /** Nul tant que le client n'a pas rempli son formulaire. */
  dossierFilledAt: string | null;
  registration: {
    registered: boolean;
    registeredAt: string | null;
    failedAttempts: number;
    lastError: { code: string | null; message: string | null; at: string } | null;
  };
  transmission: { state: string | null; code: string | null; checkedAt: string } | null;
  links: { active: number; pending: number; refused: number };
  lastCall: DernierAppel | null;
  /** La dernière relance envoyée par l'équipe. */
  askedAt: string | null;
  /** Une inscription lancée ici, que l'URSSAF n'a pas encore reçue. */
  registrationRequestedAt: string | null;
}

export type EtatDemande =
  | "awaiting_invoice"
  | "sending"
  | "deferred"
  | "in_progress"
  | "paid"
  | "refused";

export interface UrssafDemande {
  paymentId: string;
  state: EtatDemande;
  gateway: string | null;
  amount: Montant;
  urssafReference: string | null;
  invoiceNumber: string | null;
  urssafStatus: { code: string; label: string | null; at: string } | null;
  sendAttempts: number;
  lastDeferredAt: string | null;
  failureReason: string | null;
  createdAt: string;
  paidAt: string | null;
  booking: {
    id: string;
    reference: string | null;
    startsAt: string;
    clientId: string;
    clientName: string | null;
    chefProfileId: string;
    chefName: string;
  };
  lastCall: DernierAppel | null;
}

export interface UrssafAppel extends DernierAppel {
  id: string;
  mode: string;
  method: string;
  path: string;
  attempts: number;
  urssafRequestId: string;
  correlationId: string | null;
  userId: string | null;
  paymentIds: string[];
  user?: { id: string; name: string | null } | null;
  payments?: { id: string; reference: string | null; clientName: string | null }[];
}

export interface Evenement {
  at: string;
  kind: string;
  outcome: "ok" | "failed";
  code: string | null;
  label: string | null;
}

export interface UrssafDemandeDetail extends UrssafDemande {
  history: Evenement[];
  calls: UrssafAppel[];
}

export interface Page<T, C = undefined> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  counts?: C;
}

const query = (params: Record<string, string | number | undefined>) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") q.set(k, String(v));
  const s = q.toString();
  return s ? `?${s}` : "";
};

export function useUrssafOverview() {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, "apercu"],
    queryFn: () => apiFetch<UrssafOverview>("/admin/urssaf/overview"),
  });
}

export function useUrssafClients(p: { state?: EtatClient; q?: string; page: number }) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, "clients", p],
    queryFn: () =>
      apiFetch<Page<UrssafClient, Record<EtatClient | "all", number>>>(
        `/admin/urssaf/clients${query({ ...p, withMissing: "true" })}`,
      ),
    placeholderData: keepPreviousData,
  });
}

export function useUrssafDemandes(p: { state?: EtatDemande; q?: string; page: number }) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, "demandes", p],
    queryFn: () =>
      apiFetch<Page<UrssafDemande, Record<EtatDemande | "all", number>>>(
        `/admin/urssaf/requests${query(p)}`,
      ),
    placeholderData: keepPreviousData,
  });
}

export function useUrssafDemande(paymentId: string | null) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, "demande", paymentId],
    queryFn: () => apiFetch<UrssafDemandeDetail>(`/admin/urssaf/requests/${paymentId}`),
    enabled: !!paymentId,
  });
}

export type Periode = "24h" | "7d" | "30d";

export function useUrssafAppels(p: {
  outcome?: "ok" | "failed";
  operation?: string;
  since: Periode;
  q?: string;
  page: number;
}) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, "appels", p],
    queryFn: () => apiFetch<Page<UrssafAppel>>(`/admin/urssaf/calls${query(p)}`),
    placeholderData: keepPreviousData,
  });
}

/** Lance les deux relectures sans attendre la demi-heure. */
export function useRelireUrssaf() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch<{ links: Record<string, number>; requests: Record<string, number> }>(
        "/admin/urssaf/refresh",
        { method: "POST", timeoutMs: 120_000 },
      ),
    onSettled: () => qc.invalidateQueries({ queryKey: CLE }),
  });
}

/* ── Les actions sur un client ─────────────────────────────────────────────── */

export interface Correction {
  at: string;
  by: string | null;
  fields: string[];
  clientAgreed: boolean;
}

export interface Verification {
  filled: boolean;
  filledAt: string | null;
  ibanLast4: string | null;
  registered: boolean;
  problems: { field: string; code: string }[];
  corrections: Correction[];
}

const client = (userId: string) => `/admin/urssaf/clients/${userId}`;

/** Le formulaire passerait-il à l'URSSAF ? Relu à chaque ouverture. */
export function useVerification(userId: string | null) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, "verification", userId],
    queryFn: () => apiFetch<Verification>(`${client(userId!)}/check`),
    enabled: !!userId,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
}

/** Les listes et le journal changent après chaque action, même refusée. */
function useAction<V, R>(envoi: (apiFetch: ReturnType<typeof useApiFetch>, v: V) => Promise<R>) {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: V) => envoi(apiFetch, v),
    onSettled: () => qc.invalidateQueries({ queryKey: CLE }),
  });
}

export const useInscrireClient = () =>
  useAction((apiFetch, userId: string) =>
    apiFetch<{ state: EtatClient }>(`${client(userId)}/register`, {
      method: "POST",
      timeoutMs: 60_000,
    }),
  );

export const useRelireClient = () =>
  useAction((apiFetch, userId: string) =>
    apiFetch<{ state: EtatClient }>(`${client(userId)}/refresh`, {
      method: "POST",
      timeoutMs: 60_000,
    }),
  );

export const useRelancerClient = () =>
  useAction((apiFetch, userId: string) =>
    apiFetch<{ what: "form" | "correction" | "acceptance"; emailed: boolean }>(
      `${client(userId)}/ask`,
      { method: "POST" },
    ),
  );

/** Le formulaire sans le compte bancaire, que seul le client change. */
export type FormulaireCorrigeable = Omit<UrssafDossier, "iban" | "bic" | "accountHolder">;

export const useCorrigerFormulaire = () =>
  useAction(
    (
      apiFetch,
      v: { userId: string; form: FormulaireCorrigeable; clientAgreed: boolean; basedOn: string },
    ) =>
      apiFetch<{ fields: string[]; formOnly: boolean }>(`${client(v.userId)}/dossier`, {
        method: "PUT",
        body: { ...v.form, clientAgreed: v.clientAgreed, basedOn: v.basedOn },
      }),
  );
