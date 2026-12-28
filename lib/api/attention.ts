"use client";

import { useQuery } from "@tanstack/react-query";
import { useApiFetch } from "./client";

/** Ce qui attend l'équipe, un nombre par file. */
export interface AdminAttention {
  /** Problèmes signalés par un batch cooker, pas encore tranchés. */
  openIssues: number;
  /** Demandes sur-mesure que personne ne peut chiffrer. */
  quotesNeedingChef: number;
  /** Lignes de courses contestées par un client, pas encore tranchées. */
  contestedGroceryLines: number;
  /** Contestations bancaires sur des courses, à trancher ou à récupérer. */
  groceryDisputes: number;
  /** Sessions refusées par l'URSSAF et toujours dues par le client. */
  urssafRefused: number;
  /** Clients dont l'inscription à l'URSSAF a échoué. */
  urssafRegistrationsFailed: number;
  /** CESU déclarés, réception pas encore confirmée. */
  cesuToConfirm: number;
}

/** `GET /admin/attention` : une seule lecture, des comptes et aucune liste. */
export function useAdminAttention({ refetchInterval }: { refetchInterval?: number } = {}) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: ["admin", "attention"],
    queryFn: () => apiFetch<AdminAttention>("/admin/attention"),
    refetchInterval,
  });
}
