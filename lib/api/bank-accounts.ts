import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiFetch } from "./client";

/*
 * Le RIB de l'entreprise d'un batch cooker (MajorD 02/12) : le compte où partent
 * les virements faits à la main depuis la banque. Il arrive « à vérifier » ;
 * l'admin compare le document à l'IBAN saisi et le titulaire à la raison
 * sociale, puis valide ou refuse avec un motif.
 *
 * L'IBAN complet ne vient que de `reveal`, chaque lecture est tracée côté API
 * (`bank_account.revealed`) : on ne le demande qu'à l'ouverture du bloc, et
 * rien n'est gardé en cache après.
 */

export type BankAccountStatus = "missing" | "pending" | "verified" | "rejected";

export interface AdminBankAccount {
  status: BankAccountStatus;
  holderName: string | null;
  ibanCountry: string | null;
  ibanLast4: string | null;
  bic: string | null;
  document: { fileName: string; mimeType: string; sizeBytes: number } | null;
  submittedAt: string | null;
  decidedAt?: string | null;
  rejectionReason: string | null;
  checks: {
    ibanChecksum: boolean;
    bicMatchesCountry: boolean;
    holder: "match" | "mismatch" | "unknown";
    legalName: string | null;
    /** null sans mandat de prélèvement signé. */
    sameAsMandate: boolean | null;
    mandateIbanLast4: string | null;
  } | null;
}

export interface RevealedBankAccount {
  holderName: string;
  iban: string;
  bic: string;
  status: BankAccountStatus;
}

export const BANK_STATUS_LABEL: Record<BankAccountStatus, string> = {
  missing: "Non déposé",
  pending: "À vérifier",
  verified: "Vérifié",
  rejected: "Refusé",
};

const CLE = ["admin", "rib"] as const;

export function useChefBankAccount(chefProfileId: string | null) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, chefProfileId],
    queryFn: () => apiFetch<AdminBankAccount>(`/admin/chefs/${chefProfileId}/bank-account`),
    enabled: chefProfileId !== null,
  });
}

/** L'IBAN en entier : seulement bloc ouvert, jamais gardé. */
export function useRevealBankAccount(chefProfileId: string, enabled: boolean) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...CLE, chefProfileId, "reveal"],
    queryFn: () =>
      apiFetch<RevealedBankAccount>(`/admin/chefs/${chefProfileId}/bank-account/reveal`),
    enabled,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
}

export function useBankAccountDocumentUrl() {
  const apiFetch = useApiFetch();
  return useMutation({
    mutationFn: (chefProfileId: string) =>
      apiFetch<{ url: string }>(`/admin/chefs/${chefProfileId}/bank-account/document-url`),
  });
}

export function useDecideBankAccount() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      chefProfileId: string;
      decision: "verify" | "reject";
      reason?: string;
    }) =>
      apiFetch<AdminBankAccount>(`/admin/chefs/${input.chefProfileId}/bank-account/decision`, {
        method: "POST",
        body: { decision: input.decision, reason: input.reason },
      }),
    onSuccess: (compte, input) => {
      qc.setQueryData([...CLE, input.chefProfileId], compte);
      qc.invalidateQueries({ queryKey: ["admin", "versements"] });
    },
  });
}
