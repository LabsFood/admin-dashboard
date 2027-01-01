import {
  LayoutDashboard,
  CalendarRange,
  MessageSquareText,
  MessageCircle,
  Users,
  UtensilsCrossed,
  BookOpen,
  Carrot,
  Tags,
  Mail,
  Star,
  ClipboardCheck,
  Receipt,
  Settings,
  ShieldAlert,
  ShieldCheck,
  UserCircle2,
  UserCog,
  Bot,
  Flag,
  Landmark,
  Layers2,
  Gift,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  Icon: LucideIcon;
  /** Repère de section ; absent quand il répéterait le titre. */
  eyebrow?: string;
  title: string;
  subtitle: string;
}

/*
 * Le menu latéral (07/12) : en tête, ce qui attend l'équipe (« À traiter »),
 * ouvert en permanence ; puis des groupes repliables. Un groupe s'ouvre seul
 * quand l'écran affiché en fait partie.
 */
export interface NavSection {
  /** Absent pour la ligne de tête (Vue d'ensemble), qui n'a pas de titre. */
  label?: string;
  /** Repliable ; `defaultOpen` dit s'il est ouvert à l'arrivée. */
  collapsible?: boolean;
  defaultOpen?: boolean;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    items: [
      {
        href: "/",
        label: "Vue d'ensemble",
        Icon: LayoutDashboard,
        title: "Vue d'ensemble",
        subtitle: "L'activité de Lab's Food en un coup d'œil.",
      },
    ],
  },
  {
    label: "À traiter",
    items: [
      {
        href: "/signalements",
        label: "Signalements",
        Icon: Flag,
        eyebrow: "Prestations",
        title: "Signalements",
        subtitle: "Les problèmes signalés par les batch cookers sur leurs prestations, à trancher.",
      },
      {
        href: "/reservations",
        label: "Réservations",
        Icon: CalendarRange,
        eyebrow: "Sessions",
        title: "Réservations",
        subtitle: "Toutes les sessions de batch cooking, à venir et passées.",
      },
      {
        href: "/demandes",
        label: "Demandes sur-mesure",
        Icon: MessageSquareText,
        eyebrow: "Devis",
        title: "Demandes sur-mesure",
        subtitle: "Briefs clients à analyser et à chiffrer.",
      },
      {
        href: "/messagerie",
        label: "Messagerie",
        Icon: MessageCircle,
        eyebrow: "Communication",
        title: "Messagerie",
        subtitle: "Support, fils clients ↔ batch cookers, signalements.",
      },
    ],
  },
  {
    label: "Communauté",
    collapsible: true,
    defaultOpen: true,
    items: [
      {
        href: "/clients",
        label: "Clients",
        Icon: Users,
        eyebrow: "CRM",
        title: "Clients",
        subtitle: "Fichier clients, préférences et historique.",
      },
      {
        href: "/batchcookers",
        label: "Batch cookers",
        Icon: ClipboardCheck,
        eyebrow: "Recrutement & conformité",
        title: "Batch cookers",
        subtitle:
          "Candidatures, pièces justificatives et validation des comptes.",
      },
      {
        href: "/utilisateurs",
        label: "Utilisateurs",
        Icon: UserCog,
        eyebrow: "Comptes & accès",
        title: "Utilisateurs",
        subtitle: "Tous les comptes et les préinscriptions.",
      },
    ],
  },
  {
    label: "Catalogue",
    collapsible: true,
    items: [
      {
        href: "/menus",
        label: "Plats & menus",
        Icon: UtensilsCrossed,
        eyebrow: "Catalogue Lab's Food",
        title: "Plats & menus",
        subtitle:
          "La bibliothèque de la maison, les menus assemblés et les semaines à l'ardoise.",
      },
      {
        href: "/recettes",
        label: "Recettes du monde",
        Icon: BookOpen,
        eyebrow: "Inspiration",
        title: "Recettes du monde",
        subtitle: "Les plats de la maison, rangés par région culinaire.",
      },
      {
        href: "/ingredients",
        label: "Ingrédients",
        Icon: Carrot,
        eyebrow: "Recettes",
        title: "Liste commune d'ingrédients",
        subtitle:
          "Ce que les batch cookers relient à leurs recettes : régimes et saisons s'en calculent.",
      },
      {
        href: "/formules",
        label: "Formules & tarifs",
        Icon: Tags,
        eyebrow: "Offre",
        title: "Formules & tarifs",
        subtitle: "Forfaits batch cooking et tarification.",
      },
    ],
  },
  {
    label: "Qualité",
    collapsible: true,
    items: [
      {
        href: "/moderation",
        label: "Modération",
        Icon: ShieldCheck,
        eyebrow: "Catalogue des batch cookers",
        title: "Modération",
        subtitle:
          "Les plats et menus publiés par les batch cookers, à relire ou à retirer.",
      },
      {
        href: "/avis",
        label: "Avis & témoignages",
        Icon: Star,
        eyebrow: "Réputation",
        title: "Avis & témoignages",
        subtitle: "Avis vérifiés des clients sur les batch cookers, et signalements à trancher.",
      },
      {
        href: "/contact",
        label: "Messages contact",
        Icon: Mail,
        eyebrow: "Boîte de réception",
        title: "Messages de contact",
        subtitle: "Demandes reçues depuis le site principal.",
      },
      {
        href: "/protection",
        label: "Protection",
        Icon: ShieldAlert,
        eyebrow: "Qualité",
        title: "Protection",
        subtitle: "Ce qui se passe quand des robots s’en prennent au site, et comment les arrêter.",
      },
    ],
  },
  {
    label: "Finances",
    collapsible: true,
    items: [
      {
        href: "/transactions",
        label: "Transactions",
        Icon: Receipt,
        eyebrow: "Finances",
        title: "Transactions",
        subtitle: "Encaissements, commissions et versements, tous circuits confondus.",
      },
      {
        href: "/urssaf",
        label: "URSSAF",
        Icon: Landmark,
        eyebrow: "Finances",
        title: "URSSAF",
        subtitle: "Inscriptions, demandes de paiement et chaque appel à l'URSSAF, pour suivre et déboguer.",
      },
      {
        href: "/codes",
        label: "Codes et cartes",
        Icon: Gift,
        eyebrow: "Finances",
        title: "Codes promo et cartes cadeaux",
        subtitle: "Campagnes, parrainage et cartes cadeaux, avec ce qu’ils coûtent.",
      },
      {
        href: "/paliers",
        label: "Paliers",
        Icon: Layers2,
        eyebrow: "Finances",
        title: "Paliers et commissions",
        subtitle: "Ce que chaque palier paie : commission et abonnement.",
      },
      {
        href: "/budget-ia",
        label: "Budget Artemis",
        Icon: Bot,
        eyebrow: "Coûts",
        title: "Budget Artemis",
        subtitle: "Ce que coûte Artemis, d'où vient la dépense, et les plafonds qui la bornent.",
      },
    ],
  },
];

/** Hors des groupes : la roue crantée du pied du menu y mène. */
export const SETTINGS_ITEM: NavItem = {
  href: "/reglages",
  label: "Réglages du site",
  Icon: Settings,
  title: "Réglages du site",
  subtitle: "Ce que le site propose, et les règles des réservations, des courses et des paiements.",
};

/** Le compte connecté et ses notifications, depuis le menu du compte en haut à droite. */
export const ACCOUNT_ITEM: NavItem = {
  href: "/parametres",
  label: "Paramètres",
  Icon: UserCircle2,
  title: "Paramètres",
  subtitle: "Votre compte et vos notifications.",
};

export const NAV_ITEMS: NavItem[] = [
  ...NAV_SECTIONS.flatMap((s) => s.items),
  SETTINGS_ITEM,
  ACCOUNT_ITEM,
];

export function navItemByPath(pathname: string): NavItem {
  if (pathname === "/") return NAV_ITEMS[0];
  const match = NAV_ITEMS.filter(
    (i) => i.href !== "/" && pathname.startsWith(i.href),
  ).sort((a, b) => b.href.length - a.href.length)[0];
  return match ?? NAV_ITEMS[0];
}
