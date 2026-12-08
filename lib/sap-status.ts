/**
 * « Statut SAP » d'une candidature : déclaration à son nom (NOVA) ou couverture par
 * une coopérative (rouverte le 08/12). La coopérative n'est que le justificatif gardé
 * au dossier : Lab’s Food facture, autofacture et verse comme pour tous.
 */
export const SAP_STATUS_HINT =
  "Comment ce batch cooker est couvert en services à la personne : par sa propre déclaration (NOVA) ou par sa coopérative. C’est le justificatif à montrer en cas de contrôle. Cela ne change rien à la facturation : Lab’s Food facture et verse comme pour tous.";

export function sapStatusLabel(
  sap?: { path?: string; declarationNumber?: string | null; cooperativeName?: string | null } | null,
): string | undefined {
  if (sap?.path === "type-a")
    return `Déclaration propre${sap.declarationNumber ? ` · ${sap.declarationNumber}` : ""}`;
  if (sap?.path === "type-b")
    return sap.cooperativeName ? `Par sa coopérative · ${sap.cooperativeName}` : "Par sa coopérative";
  return undefined;
}
