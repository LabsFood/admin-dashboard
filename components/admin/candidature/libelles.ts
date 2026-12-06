import type { BadgeTone } from "@/components/ui/Badge";
import type {
  ChefApplicationDocument,
  ChefApplicationStatus,
  ChefDocumentFamily,
  ChefDocumentStatus,
} from "@/lib/api/types";

/* Les libellés et les tons du dossier d'une candidature, partagés par la page et
   ses morceaux. Les libellés des pièces, eux, viennent de l'API. */

export const STATUS_LABEL: Record<ChefApplicationStatus, string> = {
  submitted: "À instruire",
  "changes-requested": "Compléments demandés",
  approved: "Approuvée",
  rejected: "Refusée",
};

export const STATUS_TONE: Record<ChefApplicationStatus, BadgeTone> = {
  submitted: "info",
  "changes-requested": "warning",
  approved: "success",
  rejected: "danger",
};

export const FAMILY_LABEL: Record<ChefDocumentFamily, string> = {
  blocking: "Obligatoire",
  conditional: "Selon la situation",
  recommended: "Facultative",
};

/**
 * Pièces écrites par l'API, que personne ne juge : le mandat SEPA est la preuve
 * d'une signature recueillie par Stripe. Il se révoque à la banque ou chez
 * Stripe, pas en le refusant ici — l'API refuse d'ailleurs (403).
 */
export const SYSTEM_DOCS = new Set<ChefApplicationDocument["type"]>(["sepa-mandate"]);

export const DOC_TONE: Record<ChefDocumentStatus, BadgeTone> = {
  valid: "success",
  submitted: "warning",
  rejected: "danger",
  expired: "warning",
  missing: "neutral",
};

export const DOC_STATUS_LABEL: Record<ChefDocumentStatus, string> = {
  valid: "Validée",
  submitted: "À vérifier",
  rejected: "Refusée",
  expired: "Expirée",
  missing: "Manquante",
};

/** L'ordre de la grille : ce qu'il faut vérifier d'abord, puis le reste. */
export const DOC_ORDER: Record<ChefDocumentStatus, number> = {
  submitted: 0,
  expired: 1,
  rejected: 2,
  valid: 3,
  missing: 4,
};

export const WORK_STATUS_LABEL: Record<string, string> = {
  "eu-citizen": "Ressortissant français ou de l’UE",
  "residence-permit": "Titre de séjour autorisant à travailler",
  "renewal-pending": "Titre de séjour en cours de renouvellement",
  other: "Autre situation",
};

export const LEGAL_FORM_LABEL: Record<string, string> = {
  micro: "Micro ou auto-entrepreneur",
  "other-company": "Autre forme d’entreprise",
  "not-registered": "Pas d’entreprise",
};

export const DOSSIER_STATUS_LABEL: Record<string, string> = {
  draft: "Incomplet",
  complete: "Complet",
  reviewing: "En vérification",
  validated: "Validé",
};

export const formatSiret = (s: string) =>
  s.replace(/\D/g, "").replace(/(\d{3})(\d{3})(\d{3})(\d{5})/, "$1 $2 $3 $4");

export const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} Ko`
    : `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;
