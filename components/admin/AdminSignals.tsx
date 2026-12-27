"use client";

import { useMemo, type ReactNode } from "react";
import {
  LayoutList,
  ShieldCheck,
  Users,
  UtensilsCrossed,
  ChefHat,
} from "lucide-react";
import {
  CommandPaletteProvider,
  type PaletteItem,
} from "@/components/ui/CommandPalette";
import { initials } from "@/lib/utils";
import { NAV_ITEMS } from "@/lib/nav";
import { countryLabel } from "@/lib/countries";
import { useMe } from "@/lib/api/me";
import { catalogLabel } from "@/lib/catalog-labels";
import {
  useChefApplications,
  useClients,
} from "@/lib/api/admin";
import { CHEF_STATE_LABEL, useAdminChefs } from "@/lib/api/chefs";
import { useLabsFoodMenus, useMeals } from "@/lib/api/catalog";
import { useReviewQueue } from "@/lib/api/moderation";
import { rowToClientView } from "@/lib/api/adapt";

/* ─────────────────────────────────────────────────────────────────────────────
   La recherche de la barre du haut.

   Elle charge ses sources à l'ouverture seulement : la console a beaucoup de
   listes, les charger toutes sur chaque page pour un champ qu'on n'ouvre pas
   serait absurde. La cloche, elle, vit dans `AdminAlertBell.tsx`.
   ───────────────────────────────────────────────────────────────────────────── */

/* ── La recherche ──────────────────────────────────────────────────────────── */

function useAdminPaletteItems(ouverte: boolean, terme: string): {
  items: PaletteItem[];
  loading: boolean;
} {
  // ⌘K répond dès le premier affichage ; les listes attendent que l'accès soit vérifié.
  const actif = useMe().data?.role === "admin" && ouverte;
  const clients = useClients({ limit: 100, enabled: actif });
  const candidatures = useChefApplications({ limit: 100, enabled: actif });
  // Au-delà des 100 premiers, c'est l'API qui cherche, dès deux lettres.
  const cherche = actif && terme.length >= 2;
  const clientsTrouves = useClients({ search: terme, limit: 20, enabled: cherche });
  const candidaturesTrouvees = useChefApplications({
    q: terme.slice(0, 120),
    limit: 20,
    enabled: cherche,
  });
  // Approuvé, un batch cooker n'est plus une candidature : il se cherche à part.
  const chefsTrouves = useAdminChefs({
    q: terme.slice(0, 120),
    state: "verified",
    limit: 20,
    enabled: cherche,
  });
  const meals = useMeals({ enabled: actif });
  const menus = useLabsFoodMenus({ enabled: actif });
  const file = useReviewQueue({ review: "pending", limit: 50, enabled: actif });

  const candidaturesApi = candidaturesTrouvees.data?.data;
  const items = useMemo(() => {
    const out: PaletteItem[] = NAV_ITEMS.map((n) => ({
      id: `page:${n.href}`,
      label: n.label,
      group: "Aller à",
      href: n.href,
      Icon: n.Icon,
      keywords: `${n.eyebrow ?? ""} ${n.subtitle}`,
    }));

    if (cherche) {
      for (const c of chefsTrouves.data?.data ?? []) {
        out.push({
          id: `chef:${c.id}`,
          label: c.displayName || c.fullName || "Sans nom",
          hint: CHEF_STATE_LABEL[c.state],
          group: "Batch cookers",
          href: `/batchcookers/${c.id}`,
          Icon: ChefHat,
          keywords: `${c.fullName ?? ""} ${c.email} ${c.city ?? ""} batch cooker`,
        });
      }
    }

    const trouvees = (cherche && candidaturesApi) || [];
    const idsTrouves = new Set(trouvees.map((c) => c.id));
    for (const c of [
      ...trouvees,
      ...(candidatures.data?.data ?? []).filter((c) => !idsTrouves.has(c.id)),
    ]) {
      out.push({
        id: `cand:${c.id}`,
        label: c.name || c.reference,
        hint: c.reference,
        group: "Candidatures",
        href: `/candidatures/${c.id}`,
        Icon: ShieldCheck,
        // L'API cherche aussi dans l'e-mail, que la ligne ne porte pas : ce
        // qu'elle a trouvé répond au terme par définition.
        keywords: `${c.city ?? ""} ${c.status} candidature batch cooker ${
          idsTrouves.has(c.id) ? terme : ""
        }`,
      });
    }

    const lignes = [
      ...(clients.data?.data ?? []),
      ...((cherche && clientsTrouves.data?.data) || []),
    ].map(rowToClientView);
    const vus = new Set<string>();
    for (const c of lignes) {
      if (vus.has(c.userId)) continue;
      vus.add(c.userId);
      out.push({
        id: `client:${c.id ?? c.userId}`,
        label: c.name,
        // Sans profil, on le dit : la fiche n'existe pas encore, et la
        // recherche mène à la liste des comptes plutôt qu'à un 404.
        hint: c.hasProfile ? (c.city ?? undefined) : "profil non renseigné",
        group: "Clients",
        href: c.id ? `/clients/${c.id}` : "/utilisateurs",
        Icon: Users,
        keywords: `${c.email} ${initials(c.name)} client`,
      });
    }

    for (const m of meals.data ?? []) {
      out.push({
        id: `meal:${m.id}`,
        label: m.name,
        hint: catalogLabel[m.status],
        group: "Plats Lab's Food",
        href: `/menus/nouveau?id=${m.id}`,
        Icon: UtensilsCrossed,
        keywords: `${countryLabel(m.country)} ${m.category ?? ""} plat recette`,
      });
    }

    for (const m of menus.data ?? []) {
      out.push({
        id: `lfmenu:${m.id}`,
        label: m.title,
        hint: catalogLabel[m.status],
        group: "Menus Lab's Food",
        href: `/menus/composer?menu=${m.id}`,
        Icon: LayoutList,
        keywords: m.pitch ?? "",
      });
    }

    for (const it of file.data?.items ?? []) {
      out.push({
        id: `mod:${it.kind}:${it.id}`,
        label: it.name,
        hint: it.chefName ?? "à relire",
        group: "À relire",
        href: "/moderation",
        Icon: ShieldCheck,
        keywords: `moderation relecture ${it.kind} ${it.chefName ?? ""}`,
      });
    }

    return out;
  }, [
    cherche,
    terme,
    clients.data,
    clientsTrouves.data,
    chefsTrouves.data,
    candidatures.data,
    candidaturesApi,
    meals.data,
    menus.data,
    file.data,
  ]);

  return {
    items,
    loading:
      actif &&
      (clientsTrouves.isFetching ||
        candidaturesTrouvees.isFetching ||
        chefsTrouves.isFetching ||
        clients.isLoading ||
        candidatures.isLoading ||
        meals.isLoading ||
        menus.isLoading ||
        file.isLoading),
  };
}

export default function AdminSignals({ children }: { children: ReactNode }) {
  return (
    <CommandPaletteProvider
      useItems={useAdminPaletteItems}
      placeholder="Un écran, un client, une candidature, un plat…"
    >
      {children}
    </CommandPaletteProvider>
  );
}
