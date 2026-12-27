import { ApiError } from "./client";

/**
 * Traduit une erreur d'API en message actionnable pour l'admin.
 */
/**
 * Le détail d'un `400` de validation, champ par champ.
 *
 * Depuis le 17/10 l'API renvoie, à côté du `message[]` historique, un tableau
 * `errors: [{ field, code, message }]` où `field` est le chemin dans le corps
 * envoyé (`meals.0.portions`) et `code` le nom de la règle (`min`, `isUuid`,
 * `whitelistValidation` pour un champ inconnu). Le `message` reste en anglais :
 * il sert au développement, pas à l'affichage — c'est au formulaire de
 * traduire à partir du `code`.
 *
 * Un formulaire s'en sert pour poser l'erreur **sous le bon champ** plutôt que
 * de montrer une ligne rouge en haut de page.
 */
export interface FieldError {
  field: string;
  code: string;
  message: string;
}

export function fieldErrors(error: unknown): FieldError[] {
  if (!(error instanceof ApiError)) return [];
  const body = error.body;
  if (!body || typeof body !== "object") return [];
  const list = (body as { errors?: unknown }).errors;
  if (!Array.isArray(list)) return [];
  return list.flatMap((e) =>
    e && typeof e === "object" && typeof (e as FieldError).field === "string"
      ? [
          {
            field: String((e as FieldError).field),
            code: String((e as FieldError).code ?? ""),
            message: String((e as FieldError).message ?? ""),
          },
        ]
      : [],
  );
}

/** L'erreur d'un champ précis, s'il y en a une. */
export const errorFor = (error: unknown, field: string) =>
  fieldErrors(error).find((e) => e.field === field) ?? null;

/**
 * Les codes que l'API renvoie sur l'avance immédiate et les commissions : son
 * `message` est en anglais, ce sont ces phrases que l'admin lit.
 */
const CODE_MESSAGES: Record<string, string> = {
  URSSAF_NOT_MANUAL_OR_SIMULATED:
    "L'avance immédiate est désactivée sur ce serveur : aucune réponse ne peut être notée.",
  URSSAF_NOT_SIMULATED:
    "La passerelle URSSAF n'est pas en mode simulé sur ce serveur.",
  URSSAF_ALREADY_TRANSMITTED:
    "Cette demande est déjà notée comme saisie en manuel. Rechargez la liste.",
  URSSAF_REQUEST_SETTLED: "Cette demande a déjà reçu sa réponse. Rechargez la liste.",
  URSSAF_REFERENCE_REQUIRED:
    "Indiquez la référence donnée à la demande avant de la marquer payée.",
  URSSAF_DOSSIER_MISSING: "Ce client n'a pas encore rempli son dossier URSSAF.",
  KYC_STORAGE_UNAVAILABLE:
    "Le dossier ne peut pas être lu pour l'instant (stockage ou clé de chiffrement indisponible).",
  COMMISSION_NOT_COLLECTABLE:
    "Une des commissions choisies ne peut plus être prélevée (déjà facturée, ou prestation pas encore payée). Rechargez la liste.",
  SEPA_MANDATE_INACTIVE:
    "Ce batch cooker n'a pas de mandat SEPA actif : rien ne peut être prélevé.",
  INVALID_TRANSITION:
    "La fiche a changé d'état entre-temps. Rechargez la liste.",
  INVOICING_NOT_UPLOAD:
    "Ce serveur émet lui-même les factures (INVOICING_MODE=generated) : rien à téléverser.",
  SESSION_INVOICE_LOCKED:
    "L'URSSAF a reçu cette facture dans une demande de paiement : elle ne se remplace plus.",
  SUBSCRIPTION_BILLED:
    "Ce batch cooker paie son abonnement : c'est à lui de changer de palier, depuis son espace.",
  CHEF_PAUSED:
    "Ce batch cooker a mis son activité en pause : lui seul peut la reprendre, depuis son espace.",
  GRID_HAS_SUBSCRIBERS:
    "Des batch cookers paient un abonnement : la grille ne peut plus être désactivée.",
  INVOICE_ALREADY_ISSUED:
    "La plateforme a émis cette facture : elle ne se remplace pas.",
  SUBSCRIPTION_CHARGE_NOT_FOUND:
    "Ce paiement d'abonnement n'existe plus. Rechargez la liste.",
  NOTHING_TO_RECOVER: "Cette part n'est plus à récupérer. Rechargez la liste.",
  NO_CREDIT_NOTE_EXPECTED: "Une contestation bancaire ne demande pas d'avoir.",
  NO_FAULT_TO_NAME: "Cette contestation n'est pas à trancher. Rechargez la liste.",
  FAULT_ALREADY_NAMED: "Cette contestation est déjà tranchée. Rechargez la liste.",
  INVOICE_NUMBER_TAKEN: "Une autre facture porte déjà ce numéro.",
  UPLOAD_NOT_CONFIRMED: "Le PDF n'est pas arrivé au stockage. Recommencez le dépôt.",
  UNSUPPORTED_MEDIA_TYPE: "Une facture se dépose en PDF.",
  FILE_TOO_LARGE: "Le PDF fait plus de 10 Mo.",
  SESSION_INVOICE_NOT_FOUND: "Aucune facture n'a été téléversée pour cette séance.",
  DOCUMENT_STORAGE_UNAVAILABLE:
    "Le stockage des factures ne répond pas. Réessayez dans un instant.",
  MEAL_IN_MENU:
    "Ce plat fait partie d'un menu Lab's Food : proposez le menu entier, ou retirez-en le plat d'abord.",
  // Formules des batch cookers (08/12).
  OFFER_IN_USE:
    "Cette formule a déjà des réservations : désactivez-la plutôt que de la supprimer.",
  OFFER_NOT_FOUND: "Cette formule n'existe plus. Rechargez la page.",
  OFFER_NAME_INVALID:
    "Ce nom n'est pas possible : choisissez-en un autre que « Prestation sur-mesure ».",
  SHOPPING_FEE_WITHOUT_SHOPPING:
    "Des frais de courses ne vont qu'avec des courses faites par le batch cooker.",
  PORTION_PRICE_WITHOUT_PORTIONS:
    "Indiquez les portions comprises avant le prix d'une portion en plus.",
  // Préinscriptions et factures (22/12).
  EMAIL_ALREADY_USED: "Cette adresse email a déjà un compte.",
  NOT_A_CLIENT:
    "Ce compte n'est pas celui d'un client : le lien d'un batch cooker se renvoie depuis sa candidature.",
  USER_NOT_FOUND: "Ce compte n'existe plus. Rechargez la page.",
  CLERK_NOT_CONFIGURED:
    "Aucun compte ne peut être créé pour l'instant. Prévenez l'équipe technique.",
  INVOICE_NOT_FOUND: "Cette facture n'existe plus. Rechargez la page.",
  CLIENT_NOT_FOUND: "Ce client n'existe plus. Rechargez la page.",
  // Codes promo, parrainage et cartes cadeaux (23/12).
  PROMO_CODE_TAKEN: "Ce code existe déjà : choisissez-en un autre.",
  PROMO_CODE_USED: "Ce code a déjà servi : son nom ne change plus.",
  PROMO_CODE_FORMAT: "Un code compte 4 à 24 lettres ou chiffres.",
  PROMO_CODE_DATES: "Le dernier jour est avant le premier.",
  PROMO_CODE_VALUE: "Cette réduction est trop forte.",
  PROMO_CODE_AUDIENCE: "Cette réduction ne va pas avec ce public.",
  PROMO_CODE_NOT_FOUND: "Ce code n'existe plus. Rechargez la page.",
  REFERRAL_PERIOD_DATES: "Une période se termine avant de commencer.",
  GIFT_CARD_NOT_FOUND: "Cette carte n'existe plus. Rechargez la page.",
  GIFT_CARD_NOT_REFUNDABLE:
    "Seule une carte jamais utilisée et achetée il y a moins de 14 jours se rembourse.",
  GIFT_CARDS_UNAVAILABLE:
    "Les cartes cadeaux ne sont pas encore activées. Prévenez l'équipe technique.",
  SEND_DATE_INVALID: "Choisissez une date d'envoi dans les 12 prochains mois.",
  CODE_FORMAT: "Ce code n'a pas la bonne forme.",
  CODE_NOT_VALID: "Ce code n'existe pas, est terminé ou n'a plus d'utilisation.",
  CODE_IS_YOURS: "C'est le propre code de ce client.",
  CODE_MIN_ORDER: "Le total n'atteint pas la commande minimum de ce code.",
  CODE_NEW_CLIENTS_ONLY: "Ce code est réservé aux nouveaux clients.",
  CODE_NOT_HERE: "Ce code ne vaut pas pour cette ville ou ce batch cooker.",
  CODE_OWN_CLIENT: "Ce client a été amené par le batch cooker : aucun code ne s'applique.",
  CODE_NEEDS_BOOKING: "Un code de parrainage s'applique à une réservation, pas au client.",
  CODE_ATTEMPTS_BLOCKED: "Trop de codes faux : la saisie est bloquée quelques minutes.",
  BOOKING_PRICE_LOCKED: "Le prix de cette réservation ne change plus : un paiement a commencé.",
  BOOKING_HAS_CODE: "Cette réservation a déjà un code.",
  SERIES_NOT_FOUND: "Ces sessions régulières sont déjà arrêtées. Rechargez la page.",
  SERIES_PAUSE_INVALID: "Choisissez une date de reprise à venir, dans les six mois.",
  ACCOUNT_ARCHIVED: "Ce compte est archivé : il est en lecture seule.",
  CHEF_NOT_FOUND: "Ce batch cooker n'existe plus. Rechargez la page.",
};

const apiCode = (error: ApiError): string | undefined => {
  const body = error.body;
  return body && typeof body === "object" && typeof (body as { code?: unknown }).code === "string"
    ? (body as { code: string }).code
    : undefined;
};

export function adminErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return error instanceof Error ? error.message : "Erreur inconnue.";
  }
  const known = CODE_MESSAGES[apiCode(error) ?? ""];
  if (known) return known;

  switch (error.status) {
    case 0:
      return "API injoignable. Vérifie que le backend répond.";
    case 401:
      return "Session expirée. Reconnecte-toi puis réessaie.";
    case 403:
      return "Ton compte n'a pas le rôle admin requis pour cette action.";
    case 404:
      return "Introuvable côté API : l'élément n'existe plus (supprimé ou fusionné). Rechargez la page.";
    case 400: {
      /* Un refus de validation nomme ses champs depuis le 17/10 : on les cite
         plutôt que de répéter une phrase générique. */
      const champs = fieldErrors(error).map((e) => e.field);
      if (champs.length > 0) {
        return champs.length === 1
          ? `Le champ « ${champs[0]} » n'est pas accepté par l'API.`
          : `${champs.length} champs ne sont pas acceptés par l'API : ${champs.join(", ")}.`;
      }
      return error.message || "La requête a été refusée.";
    }
    case 409:
    case 422:
      return error.message || "Cette adresse email est déjà utilisée.";
    case 503:
      return "Ce service est momentanément indisponible. Réessayez dans un instant.";
    default:
      return error.message || `Échec de la requête (${error.status}).`;
  }
}
