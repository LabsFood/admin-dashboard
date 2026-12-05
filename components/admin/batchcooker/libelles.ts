/* ─────────────────────────────────────────────────────────────────────────────
   La fiche d'un batch cooker.

   Le paramètre de route est l'id de **candidature**, parce que c'est par là
   qu'on arrive — aucune route ne liste les batch cookers, et la liste du
   réseau est bâtie sur les candidatures approuvées. Le détail de la
   candidature porte `chefProfileId`, qui ouvre ensuite ses plats, ses menus
   et sa vitrine.

   Ce que l'API ne sait pas dire, l'écran le nomme au lieu de l'inventer :
   l'agenda n'existe nulle part et il n'y a pas d'avis. Les prestations, elles,
   se reconstituent — `GET /bookings` rend toute la base et l'onglet filtre
   après coup, en disant ce que ce détour coûte.
   ───────────────────────────────────────────────────────────────────────────── */

export type Onglet = "profil" | "plats" | "menus" | "vitrine" | "prestations" | "transactions";

export const WORK_STATUS_LABEL: Record<string, string> = {
  "eu-citizen": "Ressortissant français ou de l'Union européenne",
  "residence-permit": "Titre de séjour autorisant à travailler",
  "renewal-pending": "Titre de séjour en cours de renouvellement",
  other: "Autre situation",
};

export const LEGAL_FORM_LABEL: Record<string, string> = {
  micro: "Micro ou auto-entrepreneur",
  "other-company": "Autre forme d'entreprise",
  "not-registered": "Pas d'entreprise",
};
