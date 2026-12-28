import type { BadgeTone } from "@/components/ui/Badge";
import type { DernierAppel, EtatClient, EtatDemande, Montant } from "@/lib/api/urssaf";
import { jourParis } from "@/lib/time";

/* Libellés et formats de la page URSSAF. Les codes viennent de l'API. */

export const ETAT_CLIENT: Record<EtatClient, { label: string; tone: BadgeTone; info: string }> = {
  form_missing: {
    label: "Formulaire à remplir",
    tone: "neutral",
    info: "Le client n'a pas encore rempli son formulaire : l'inscription est impossible sans lui.",
  },
  to_register: {
    label: "À inscrire",
    tone: "info",
    info: "Son formulaire est rempli : vous pouvez lancer son inscription.",
  },
  registration_failed: {
    label: "Échec d'inscription",
    tone: "danger",
    info: "L'URSSAF a refusé ou n'a pas répondu : le motif est affiché dessous.",
  },
  pending: {
    label: "Acceptation attendue",
    tone: "warning",
    info: "Le client doit valider l'e-mail que l'URSSAF lui a envoyé.",
  },
  active: {
    label: "Inscrit",
    tone: "success",
    info: "Le client a accepté : ses sessions peuvent se régler en avance immédiate.",
  },
  blocked: {
    label: "Bloqué",
    tone: "danger",
    info: "L'URSSAF n'accepte plus de demande pour ce client.",
  },
};

export const ETAT_DEMANDE: Record<EtatDemande, { label: string; tone: BadgeTone }> = {
  awaiting_invoice: { label: "Facture à téléverser", tone: "neutral" },
  sending: { label: "Envoi en cours", tone: "info" },
  deferred: { label: "Envoi reporté", tone: "danger" },
  in_progress: { label: "Chez l'URSSAF", tone: "warning" },
  paid: { label: "Payée", tone: "success" },
  refused: { label: "Refusée", tone: "danger" },
};

export const OPERATION: Record<string, string> = {
  "010": "010 Inscription",
  "020": "020 Autorisation",
  "050": "050 Envoi d'une demande",
  "070": "070 Suivi des demandes",
  token: "Jeton d'accès",
};

export const MODE: Record<string, string> = {
  sandbox: "Bac à sable",
  live: "Production",
  manual: "Mode manuel",
  simulated: "Mode simulé",
  disabled: "Désactivé",
};

export const centimes = (c: number) =>
  `${(c / 100).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

export const taux = (bps: number) =>
  `${(bps / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} %`;

/** HT, taux et TTC, le taux venant de l'API. */
export const montantDetail = (m: Montant) =>
  `${centimes(m.htCents)} HT · TVA ${taux(m.vatRateBps)}`;

export const heure = (iso: string) =>
  new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });

/** « 15:00 » aujourd'hui, « 12/12 09:30 » avant. */
export const quand = (iso: string | null | undefined) => {
  if (!iso) return "—";
  const d = new Date(iso);
  const today = jourParis() === jourParis(d);
  return today
    ? heure(iso)
    : `${d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", timeZone: "Europe/Paris" })} ${heure(iso)}`;
};

export const quandSecondes = (iso: string) => {
  const d = new Date(iso);
  return `${d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", timeZone: "Europe/Paris" })} ${d.toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris" })}`;
};

export const duree = (ms: number) => (ms >= 1000 ? `${Math.round(ms / 100) / 10} s` : `${ms} ms`);

/** Le résultat d'un appel en une ligne : « HTTP 200 », « Injoignable », « HTTP 500 · CODE ». */
export const resultat = (c: Pick<DernierAppel, "httpStatus" | "errorCode">) =>
  c.httpStatus === 0
    ? "Injoignable"
    : c.errorCode
      ? `HTTP ${c.httpStatus} · ${c.errorCode}`
      : `HTTP ${c.httpStatus}`;

/** Un identifiant long raccourci : début…fin. */
export const court = (id: string) => (id.length > 12 ? `${id.slice(0, 4)}…${id.slice(-4)}` : id);

/** D'où vient l'appel : une tâche planifiée ou une requête. */
export const origine = (correlationId: string | null) => {
  if (!correlationId) return "—";
  if (correlationId.startsWith("job-urssaf-links")) return "Tâche rattachements";
  if (correlationId.startsWith("job-urssaf-payments")) return "Tâche demandes";
  if (correlationId.startsWith("job-")) return "Tâche planifiée";
  return "Requête";
};
