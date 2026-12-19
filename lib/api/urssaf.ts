"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiFetch } from "./client";

/* ─────────────────────────────────────────────────────────────────────────────
   Suivi URSSAF (`/admin/urssaf/*`, LF-BackEnd).

   Lecture seule : où en est chaque client (inscription 010, autorisation 020),
   chaque demande de paiement (envoi 050, suivi 070) et chaque appel fait à
   l'URSSAF. Les corrections restent dans Transactions › Avance immédiate.
   Aucun corps de requête ni champ du dossier n'arrive jusqu'ici.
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

export type EtatClient = "to_register" | "registration_failed" | "pending" | "active" | "blocked";

export interface UrssafClient {
  userId: string;
  name: string | null;
  state: EtatClient;
  dossierFilledAt: string;
  registration: {
    registered: boolean;
    registeredAt: string | null;
    failedAttempts: number;
    lastError: { code: string | null; message: string | null; at: string } | null;
  };
  transmission: { state: string | null; code: string | null; checkedAt: string } | null;
  links: { active: number; pending: number; refused: number };
  lastCall: DernierAppel | null;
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
        `/admin/urssaf/clients${query(p)}`,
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
