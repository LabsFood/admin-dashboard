/**
 * Ce que la console dit d'un refus de l'API. Son `message` est en anglais, écrit pour le
 * développement : il reste lisible dans `ApiError.body`, jamais à l'écran.
 *
 * Sans dépendance, pour que `client.ts` s'en serve en créant l'erreur.
 */

/** Un code de l'API, et la phrase que l'admin lit à la place de son message anglais. */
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
  CODE_NOT_VALID: "Ce code n'existe pas, est éteint, terminé ou n'a plus d'utilisation.",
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
  ACCOUNT_BLOCKED: "Ce compte est bloqué : débloquez-le d'abord.",
  CANNOT_BLOCK_ADMIN: "Un compte de l'équipe ne se bloque pas depuis la console.",
  HELD_APPLICATION_NOT_FOUND: "Cette candidature a déjà été traitée. Rechargez la page.",
  ACCOUNT_ARCHIVED: "Ce compte est archivé : il est en lecture seule.",
  CHEF_NOT_FOUND: "Ce batch cooker n'existe plus. Rechargez la page.",
  // Communs à plusieurs écrans (27/12).
  CHANGED_MEANWHILE: "Quelqu'un d'autre a modifié cet élément. Rechargez la page.",
  DOCUMENT_REQUIRED: "Un document obligatoire manque ou n'est pas validé.",
  DOCUMENT_NOT_FOUND: "Ce document n'existe plus. Rechargez la page.",
  REASON_REQUIRED: "Écrivez un motif.",
  RATE_LIMITED: "Trop d'actions en peu de temps. Patientez une minute.",
  PAYMENTS_UNAVAILABLE: "Stripe ne répond pas pour l'instant. Rien n'a été débité : réessayez.",
  STRIPE_UNAVAILABLE: "Stripe ne répond pas pour l'instant. Réessayez dans un instant.",
  GEO_UNAVAILABLE: "La base des communes ne répond pas. Réessayez dans un instant.",
  ZONE_CITY_UNKNOWN: "Une des villes n'existe pas dans la base officielle des communes.",
  // Comptes et candidatures.
  LAST_ADMIN: "C'est le dernier compte admin : il ne peut pas être supprimé.",
  USER_HAS_OPEN_BOOKINGS: "Ce compte a encore des réservations en cours : terminez-les ou annulez-les d'abord.",
  CLERK_DELETE_FAILED: "La connexion de ce compte n'a pas pu être supprimée. Réessayez dans un instant.",
  APPLICATION_DECIDED: "Cette candidature a déjà reçu une décision. Rechargez la page.",
  APPLICATION_NOT_APPROVED: "La candidature n'est pas approuvée : validez-la d'abord.",
  CHEF_NOT_VERIFIED: "Ce batch cooker n'est pas vérifié : approuvez d'abord sa candidature.",
  CHEF_PROFILE_NOT_FOUND: "Ce batch cooker n'existe plus. Rechargez la page.",
  NOT_A_CHEF: "Ce compte n'est pas celui d'un batch cooker.",
  // Réservations.
  BOOKING_NOT_FOUND: "Cette réservation n'existe plus. Rechargez la page.",
  BOOKING_LOCKED: "Cette réservation ne se modifie plus à ce stade.",
  BOOKING_CANCELLED: "Cette réservation est annulée.",
  BOOKING_PAID: "Cette réservation est déjà payée.",
  BOOKING_STARTED: "Cette session a déjà commencé.",
  BOOKING_DISPUTED: "Cette réservation est en litige : tranchez-le d'abord.",
  BOOKING_NOT_DUE: "Cette session n'a pas encore eu lieu.",
  SLOT_UNAVAILABLE: "Ce créneau n'est plus libre. Choisissez-en un autre.",
  CHEF_ALREADY_BOOKED: "Le batch cooker a déjà une session à cette heure.",
  CHEF_CLOSED_ON_DATE: "Le batch cooker ne travaille pas ce jour-là.",
  CHEF_NOT_AVAILABLE: "Ce batch cooker n'est pas disponible pour le moment.",
  CHEF_UNAVAILABLE: "Ce batch cooker ne peut pas prendre de nouvelle réservation pour le moment.",
  SAME_PERSON: "Le client et le batch cooker sont la même personne.",
  MEAL_UNAVAILABLE: "Un des plats n'est plus proposé. Rechargez la page.",
  ALLERGIES_NOT_DECLARED: "Le client n'a pas encore répondu à la question des allergies.",
  ALLERGEN_CONFLICT: "Un des plats contient un allergène déclaré par le client.",
  ALLERGENS_UNVERIFIED: "Les allergènes d'un des plats n'ont pas été vérifiés.",
  CONTRACT_CONSENT_REQUIRED: "Le client doit d'abord accepter les conditions de vente.",
  ISSUE_NOT_FOUND: "Ce signalement n'existe plus. Rechargez la page.",
  ISSUE_RESOLVED: "Ce signalement est déjà traité. Rechargez la page.",
  REVIEW_NOT_FOUND: "Cet avis n'existe plus. Rechargez la page.",
  // Paiements.
  ALREADY_PAID: "C'est déjà payé. Rechargez la page.",
  AMOUNT_MISMATCH: "Le montant a changé entre-temps. Rechargez la page.",
  CARD_PAYMENT_UNDER_WAY: "Un paiement par carte est en cours. Attendez sa réponse.",
  CARD_NOT_SAVED: "Aucune carte n'est enregistrée pour cette réservation.",
  CHARGE_UNANSWERED: "Stripe n'a pas encore répondu à ce prélèvement. Attendez sa réponse avant d'en lancer un autre.",
  CHEF_ACCOUNT_NOT_READY: "Le compte Stripe de ce batch cooker n'est pas prêt.",
  CANCELLATION_FEE_NOT_DUE: "Aucuns frais d'annulation ne sont dus. Rechargez la page.",
  CANCELLATION_FEE_NOT_FOUND: "Ces frais d'annulation n'existent plus. Rechargez la page.",
  CANCELLATION_CHARGE_NOT_FOUND: "Ces frais d'annulation n'existent plus. Rechargez la page.",
  CANCELLATION_CHARGE_PROCESSING: "Le prélèvement de ces frais est en cours. Réessayez dans un instant.",
  PAYOUT_STRIPE_ACCOUNT_MISSING: "Ce batch cooker n'a pas de compte Stripe : le versement se fait par virement.",
  PAYOUT_STATEMENT_INCOMPLETE: "Ce relevé est incomplet : le versement ne peut pas partir.",
  BANK_ACCOUNT_MISSING: "Ce batch cooker n'a pas déposé de RIB.",
  BANK_ACCOUNT_UNAVAILABLE: "Le RIB ne peut pas être lu pour l'instant. Réessayez dans un instant.",
  BANK_FEED_UNAVAILABLE: "Le relevé de la banque ne répond pas. Réessayez dans un instant.",
  DEBIT_IN_PROGRESS: "Un prélèvement est déjà en cours pour cette facture.",
  DEBIT_NOT_POSSIBLE: "Cette facture ne peut pas être prélevée.",
  DEBIT_ATTEMPTS_EXHAUSTED: "Le nombre de tentatives est atteint : réglez cette facture avec le batch cooker.",
  INVOICE_NOT_ISSUED: "Cette facture n'est pas encore émise.",
  INVOICE_IS_CREDIT_NOTE: "C'est un avoir : il ne se prélève pas.",
  CREDIT_NOTE_NOT_OPEN: "Cet avoir est déjà soldé. Rechargez la page.",
  SESSION_INVOICE_INVALID: "Cette facture ne correspond pas à la session : vérifiez le numéro, la date et le montant.",
  SUBSCRIPTION_INVOICE_INVALID: "Cette facture n'est pas acceptée : vérifiez le numéro et la date.",
  LEGACY_INVOICING_DISABLED: "Cette action appartient à l'ancien mode de facturation, désactivé.",
  NO_PROOF: "Le client n'a pas joint de justificatif.",
  // URSSAF.
  URSSAF_UNAVAILABLE: "L'URSSAF ne répond pas pour l'instant. Réessayez plus tard.",
  URSSAF_UNREACHABLE: "L'URSSAF ne répond pas pour l'instant. Réessayez plus tard.",
  URSSAF_API_OFF: "La connexion à l'URSSAF est désactivée sur ce serveur.",
  ADDRESS_CITY_MISMATCH: "La commune ne correspond pas au code postal.",
  ADDRESS_OUTSIDE_FRANCE: "L'avance immédiate demande une adresse en France.",
  URSSAF_NOT_REGISTERED: "Ce client n'est pas encore inscrit à l'URSSAF.",
  URSSAF_ALREADY_REGISTERED:
    "L'URSSAF a déjà reçu ce formulaire : le client doit la contacter pour le changer.",
  URSSAF_REGISTRATION_REFUSED:
    "L'URSSAF a refusé l'inscription. Le motif est dans la liste des clients.",
  URSSAF_DOSSIER_CHANGED:
    "Le formulaire a changé depuis son ouverture. Fermez-le puis rouvrez-le.",
  URSSAF_AGREEMENT_REQUIRED: "Cette modification demande l'accord du client.",
  URSSAF_ALREADY_ASKED: "Ce client a déjà été relancé il y a moins d'une heure.",
  URSSAF_NOTHING_TO_ASK: "Le client n'a rien à faire pour l'instant. Rechargez la liste.",
  URSSAF_REQUEST_NOT_FOUND: "Cette demande n'existe plus. Rechargez la page.",
  URSSAF_NOT_SETTLED: "L'URSSAF n'a pas encore payé cette demande.",
  URSSAF_DOSSIER_INVALID: "Le dossier URSSAF du client contient une erreur : demandez-lui de le corriger.",
  // Courses.
  GROCERY_LINE_NOT_FOUND: "Cette ligne n'existe plus. Rechargez la page.",
  GROCERY_LINE_DECIDED: "Cette ligne est déjà tranchée. Rechargez la page.",
  GROCERY_DISPUTE_NOT_PENDING: "Cette contestation n'est plus à trancher. Rechargez la page.",
  GROCERY_DISPUTE_DECIDED: "Cette contestation est déjà tranchée. Rechargez la page.",
  GROCERY_DISPUTE_OPEN: "La banque n'a pas encore rendu sa réponse sur cette contestation.",
  GROCERY_ALREADY_CHARGED: "Ces courses sont déjà prélevées.",
  // Demandes sur-mesure.
  QUOTE_NOT_FOUND: "Cette demande n'existe plus. Rechargez la page.",
  QUOTE_CLOSED: "Cette demande est terminée : elle ne se modifie plus.",
  QUOTE_ALREADY_ACCEPTED: "Le client a déjà accepté une offre sur cette demande.",
  QUOTE_HAS_NO_CHEF: "Affectez d'abord un batch cooker à cette demande.",
  QUOTE_HAS_NO_DATE: "Cette demande n'a pas de date : ajoutez-en une.",
  OFFER_ALREADY_ACTIVE: "Une offre attend déjà la réponse du client.",
  OFFER_NOT_ACTIVE: "Cette offre n'est plus en cours. Rechargez la page.",
  OFFER_EXPIRED: "Cette offre a expiré.",
  PRICE_GIVEN_TWICE: "Indiquez un seul prix : celui du client, ou le net du batch cooker.",
  NET_TOO_LOW: "Ce prix est trop bas : le batch cooker toucherait moins de 10 € net.",
  CHEF_NOT_ASSIGNABLE: "Ce batch cooker ne peut pas être affecté : il n'est pas vérifié.",
  CHEF_OUT_OF_AREA: "Ce batch cooker ne se déplace pas dans cette ville.",
  CLOSE_OR_ASSIGN: "Clôturez la demande ou affectez un batch cooker, pas les deux à la fois.",
  DATE_TOO_SOON: "Cette date est trop proche.",
  DATE_TOO_FAR: "Cette date est trop lointaine.",
  COMMISSION_UNPAID: "Ce batch cooker a une commission impayée : il ne peut pas prendre de nouvelle demande.",
  // Plats, menus et ingrédients.
  CONTENT_NOT_OWNED: "Ce contenu appartient à un batch cooker : il ne se modifie pas d'ici.",
  MEAL_BOOKED: "Ce plat est dans des réservations : archivez-le plutôt que de le supprimer.",
  MENU_WEEK_EXISTS: "Un menu existe déjà pour cette semaine.",
  MENU_WEEK_NOT_FOUND: "Ce menu n'existe plus. Rechargez la page.",
  MENU_NOT_PUBLISHABLE: "Ce menu ne peut pas être publié : un de ses plats n'est pas prêt.",
  MENU_FROZEN: "Les plats de cette session sont figés.",
  RECIPE_NOT_READY: "La recette n'est pas complète : le plat ne peut pas être publié.",
  RECIPE_CONFLICT: "Cette recette a été modifiée entre-temps. Rechargez avant d'enregistrer.",
  INGREDIENT_ALREADY_LISTED: "Cet ingrédient est déjà dans la liste.",
  INGREDIENT_NOT_FOUND: "Cet ingrédient n'existe plus. Rechargez la page.",
  INGREDIENT_NOT_PENDING: "Cet ingrédient est déjà traité. Rechargez la page.",
  INGREDIENT_MERGE_TARGET_INVALID: "L'ingrédient choisi pour la fusion ne convient pas.",
  RECIPE_IMPORT_QUOTA: "La limite d'imports via Artemis est atteinte pour l'instant.",
  PDF_TOO_LONG: "Ce PDF a trop de pages.",
  PDF_ENCRYPTED: "Ce PDF est protégé par un mot de passe.",
  PHOTOS_UNAVAILABLE: "Le stockage des photos ne répond pas. Réessayez dans un instant.",
  // Messages.
  CONVERSATION_NOT_FOUND: "Cette conversation n'existe plus. Rechargez la page.",
  CONTACT_MESSAGE_NOT_FOUND: "Ce message n'existe plus. Rechargez la page.",
  EMAIL_NOT_SENT: "L'email n'est pas parti. Réessayez dans un instant.",
};

const codeOf = (body: unknown): string | undefined => {
  const code = (body as { code?: unknown } | null)?.code;
  return typeof code === "string" ? code : undefined;
};

/** Ce code a sa phrase : elle passe avant tout le reste. */
export const codeConnu = (body: unknown) => (codeOf(body) ?? "") in CODE_MESSAGES;

/** Le message est déjà une phrase française écrite pour la personne (Artemis, par exemple). */
const ecritPourLaPersonne = (m: unknown): m is string =>
  typeof m === "string" &&
  (/[éèêàâçùûôîœ]/i.test(m) ||
    (m.match(/\b(le|la|les|de|des|du|un|une|ce|cette|votre|vos|vous|pas|est)\b/gi)?.length ?? 0) >= 2) &&
  !/\b(the|is|are|not|this|cannot|must|only|no|your|of)\b/i.test(m) &&
  !/HTTP|[A-Z]{2,}_[A-Z]|`/.test(m);

/** Ce qu'un refus veut dire d'après son seul statut. */
function texteStatut(status: number): string {
  if (status === 0) return "Le serveur ne répond pas. Vérifiez votre connexion, puis réessayez.";
  if (status === 400 || status === 422)
    return "Une information n'a pas été acceptée. Vérifiez la saisie, puis réessayez.";
  if (status === 401) return "Votre session a expiré. Reconnectez-vous, puis réessayez.";
  if (status === 403) return "Votre compte n'a pas le droit de faire cette action.";
  if (status === 404) return "Cet élément n'existe plus. Rechargez la page.";
  if (status === 409) return "La situation a changé entre-temps. Rechargez la page, puis réessayez.";
  if (status === 413) return "Le fichier est trop lourd.";
  if (status === 429) return "Trop d'essais en peu de temps. Patientez une minute, puis réessayez.";
  if (status === 503) return "Ce service est momentanément indisponible. Réessayez dans un instant.";
  if (status >= 500) return "Un problème technique empêche de terminer. Réessayez dans quelques minutes.";
  return "L'action n'a pas abouti. Réessayez dans un instant.";
}

/**
 * La phrase d'un refus : celle de son code, sinon le message s'il est déjà écrit pour la
 * personne, sinon celle de son statut, suivie du code inconnu à transmettre à l'équipe.
 */
export function texteRefus(status: number, body: unknown): string {
  const code = codeOf(body);
  const known = CODE_MESSAGES[code ?? ""];
  if (known) return known;
  const message = (body as { message?: unknown } | null)?.message;
  if (ecritPourLaPersonne(message)) return message;
  return code && code !== "VALIDATION_FAILED"
    ? `${texteStatut(status)} (code ${code})`
    : texteStatut(status);
}
