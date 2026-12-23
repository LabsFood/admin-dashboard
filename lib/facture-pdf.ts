/* ─────────────────────────────────────────────────────────────────────────────
   Contrôler la facture avant de l'envoyer au client (cahier du 23/12, 6.4).

   Un fichier texte renommé en « .pdf » passait : le navigateur devine le type
   d'après le nom. On lit donc le début du fichier. L'API ne le refait pas encore.
   ───────────────────────────────────────────────────────────────────────────── */

/** Un vrai PDF porte `%PDF-` dans ses premiers octets, parfois après un en-tête. */
export async function estUnPdf(file: Blob): Promise<boolean> {
  return (await file.slice(0, 1024).text()).includes("%PDF-");
}

/** « 1 234,50 € » → 123450 ; `null` : ce n'est pas un montant. */
export function lireMontant(saisie: string): number | null {
  const net = saisie.replace(/[\s€]/g, "").replace(",", ".");
  return /^\d+(\.\d{1,2})?$/.test(net) ? Math.round(Number(net) * 100) : null;
}
