import { ApiError } from "@/lib/api/client";
import { adminErrorMessage } from "@/lib/api/errors";
import { isQuoteOpen, needsChef, type Quote, type QuoteStatus, type TimeSlot } from "@/lib/api/quotes";
import { plie } from "@/lib/plats-recherche";

/* ─────────────────────────────────────────────────────────────────────────────
   Le tri de la file : où en est chaque demande, vu par l'équipe.

   Quatre étapes, qui se suivent : personne pour répondre (à attribuer), un batch
   cooker mais pas d'offre (à chiffrer), une offre qui attend le client (chez le
   client), puis l'offre acceptée. Le reste (retirée, classée) n'est plus une
   file : le sélecteur d'état le retrouve.
   ───────────────────────────────────────────────────────────────────────────── */

export type Triage = "a_attribuer" | "a_chiffrer" | "chez_client" | "acceptee";

export const TRIAGES: { id: Triage; label: string; detail: string; urgent?: boolean }[] = [
  { id: "a_attribuer", label: "À attribuer", detail: "Personne pour répondre au client", urgent: true },
  { id: "a_chiffrer", label: "À chiffrer", detail: "Un batch cooker, pas encore d’offre" },
  { id: "chez_client", label: "Chez le client", detail: "Offre envoyée, réponse attendue" },
  { id: "acceptee", label: "Acceptées", detail: "Prestation créée" },
];

/** L'étape d'une demande, ou `null` quand elle est close sans prestation. */
export function triageOf(q: Quote): Triage | null {
  if (q.status === "accepted") return "acceptee";
  if (!isQuoteOpen(q)) return null;
  // Un batch cooker qui décline laisse la demande sans personne pour répondre.
  if (needsChef(q) || q.status === "chef_declined") return "a_attribuer";
  if (q.activeOffer) return "chez_client";
  return "a_chiffrer";
}

/** Ce que montre la liste : tout, une étape du tri, ou un état de l'API. */
export type Filtre = "all" | Triage | QuoteStatus;

export const TRIAGE_IDS = new Set<string>(TRIAGES.map((t) => t.id));

export function garde(q: Quote, filtre: Filtre): boolean {
  if (filtre === "all") return true;
  if (TRIAGE_IDS.has(filtre)) return triageOf(q) === filtre;
  return q.status === filtre;
}

/** Ce qu'on retient d'une demande pour la retrouver. */
export const textes = (q: Quote) =>
  plie(
    [
      q.reference,
      q.title,
      q.client?.name,
      q.client?.email,
      q.client?.phone,
      q.assignedChef?.displayName,
      q.address?.city,
      q.address?.postalCode,
      q.cuisine,
      q.occasion,
    ]
      .filter(Boolean)
      .join(" "),
  );

/** Les refus de l'API propres aux demandes, dits pour l'admin. */
const MESSAGES: Record<string, string> = {
  QUOTE_CLOSED: "Cette demande est close : elle ne peut plus être modifiée.",
  OFFER_PENDING: "Une offre attend la réponse du client : le statut suivra sa réponse.",
  OFFER_ALREADY_ACTIVE: "Une offre attend déjà la réponse du client.",
  QUOTE_HAS_NO_CHEF: "Affectez d'abord un batch cooker : l'offre part en son nom.",
  CHEF_NOT_ASSIGNABLE: "Ce compte n'est pas un batch cooker vérifié.",
};

export const quoteError = (error: unknown) =>
  (error instanceof ApiError &&
    MESSAGES[(error.body as { code?: string } | null)?.code ?? ""]) ||
  adminErrorMessage(error);

/* ── Les dates, en court ──────────────────────────────────────────────────── */

const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** `2026-12-20` → « Sam. 20 déc. ». Une date de calendrier, sans fuseau. */
export const jourCourt = (isoDay: string) =>
  majuscule(
    new Date(`${isoDay.slice(0, 10)}T12:00:00Z`).toLocaleDateString("fr-FR", {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }),
  );

/** Un instant → « 2 déc. », pour « reçue le ». */
export const dateCourte = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    timeZone: "Europe/Paris",
  });

export const momentCourt: Record<TimeSlot, string> = {
  morning: "matin",
  afternoon: "après-midi",
  evening: "soir",
};

/** Les heures du créneau, sous le moment : « 18 h – 22 h ». */
export const heuresCreneau: Record<TimeSlot, string> = {
  morning: "9 h – 13 h",
  afternoon: "14 h – 18 h",
  evening: "18 h – 22 h",
};
