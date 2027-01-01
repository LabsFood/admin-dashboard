"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { NAV_SECTIONS, type NavSection } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { useMe } from "@/lib/api/me";
import { needsChef, useQuotes } from "@/lib/api/quotes";
import { useChefApplications } from "@/lib/api/admin";
import { openBookings, useBookingCounts } from "@/lib/api/bookings";
import { useAdminConversationCounts } from "@/lib/api/messaging";
import { useContactCounts } from "@/lib/api/contact";
import { useProtection } from "@/lib/api/protection";
import { useBookingIssues } from "@/lib/api/signalements";

/*
 * Le menu latéral, partagé par la barre (grand écran) et le tiroir (mobile).
 *
 * Une pastille est une promesse de travail à faire : elles sont toutes
 * comptées sur l'API. Un groupe replié qui en cache une affiche leur somme à
 * côté de son chevron, pour qu'on ne rate rien en le gardant fermé.
 */

function useNavBadges(): Record<string, number> {
  // Le menu s'affiche avant que `/me` ait répondu : rien n'est compté d'ici là.
  const enabled = useMe().data?.role === "admin";
  // Messages support non lus et conversations signalées.
  const messaging = useAdminConversationCounts({ enabled }).data;
  // Les demandes sur-mesure que personne ne peut encore traiter.
  const aAttribuer = (useQuotes({ enabled }).data ?? []).filter(needsChef);
  // Même fraîcheur que la cloche : le menu est sur chaque page.
  const candidatures = useChefApplications({
    status: "submitted",
    limit: 1,
    enabled,
    staleTime: 5 * 60_000,
  });
  // Cache partagé avec la vue d'ensemble et l'écran des réservations.
  const reservations = useBookingCounts({ enabled });
  // Cache partagé avec l'écran des signalements.
  const signalements = useBookingIssues("open", { enabled });

  return {
    "/signalements": signalements.data?.counts.open ?? 0,
    "/reservations": openBookings(reservations.data),
    "/demandes": aAttribuer.length,
    "/messagerie": (messaging?.unread ?? 0) + (messaging?.flagged ?? 0),
    "/batchcookers": candidatures.data?.meta?.total ?? 0,
    "/contact": useContactCounts({ enabled }).data?.new ?? 0,
    // Les candidatures mises en attente pendant une attaque.
    "/protection": useProtection({ enabled }).data?.heldApplications ?? 0,
  };
}

export function isNavActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function Badge({ n, active }: { n: number; active?: boolean }) {
  return (
    <span
      className={cn(
        "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 tabular-nums text-[10px] font-semibold",
        active ? "bg-white text-terra-ink" : "bg-terra text-white",
      )}
    >
      {n}
    </span>
  );
}

export function NavGroup({
  section,
  badges,
  pathname,
  onNavigate,
}: {
  section: NavSection;
  badges: Record<string, number>;
  pathname: string;
  onNavigate?: () => void;
}) {
  const contientActif = section.items.some((i) => isNavActive(pathname, i.href));
  const [ouvert, setOuvert] = useState(!section.collapsible || !!section.defaultOpen);
  // L'écran affiché est toujours visible dans le menu.
  const visible = !section.collapsible || ouvert || contientActif;
  const cache = section.items.reduce((n, i) => n + (badges[i.href] ?? 0), 0);

  return (
    <div className={section.label ? "mb-4" : "mb-5"}>
      {section.label &&
        (section.collapsible ? (
          <button
            type="button"
            onClick={() => setOuvert(!visible)}
            aria-expanded={visible}
            className="flex w-full items-center gap-2 rounded-lg px-3 pb-1.5 pt-1 text-left text-[11px] font-bold uppercase tracking-[0.16em] text-terra-soft transition-colors hover:text-white"
          >
            <span className="flex-1">{section.label}</span>
            {!visible && cache > 0 && <Badge n={cache} />}
            <ChevronDown
              className={cn("h-3.5 w-3.5 shrink-0 transition-transform", !visible && "-rotate-90")}
              aria-hidden
            />
          </button>
        ) : (
          <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-terra-soft">
            {section.label}
          </p>
        ))}
      {visible && (
        <ul className="space-y-0.5">
          {section.items.map(({ href, label, Icon }) => {
            const active = isNavActive(pathname, href);
            const badge = badges[href];
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-terra font-semibold text-white"
                      : "text-white/70 hover:bg-white/[0.07] hover:text-white",
                  )}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={active ? 2.4 : 2} />
                  <span className="flex-1 truncate">{label}</span>
                  {badge ? <Badge n={badge} active={active} /> : null}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const badges = useNavBadges();
  return (
    <>
      {NAV_SECTIONS.map((section) => (
        <NavGroup
          key={section.label ?? "tete"}
          section={section}
          badges={badges}
          pathname={pathname}
          onNavigate={onNavigate}
        />
      ))}
    </>
  );
}
