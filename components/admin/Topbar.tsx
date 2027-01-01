"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LogOut, Menu, Settings, UserCircle2, X } from "lucide-react";
import {
  PaletteIconTrigger,
  PaletteTrigger,
} from "@/components/ui/CommandPalette";
import { AdminAlertBell } from "./AdminAlertBell";
import { Avatar, AvatarEditor } from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMe } from "@/lib/api/me";
import { navItemByPath } from "@/lib/nav";
import { SidebarNav } from "./SidebarNav";
import { useAuth } from "@/lib/auth";
import Logo from "./Logo";

export default function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const me = useMe();
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const meta = navItemByPath(pathname);

  const logout = () => {
    signOut();
    router.replace("/login");
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[rgba(0,35,75,0.07)] bg-cream/85 backdrop-blur-md">
        <div className="flex items-center gap-4 px-4 py-3.5 sm:px-6">
          <button
            onClick={() => setDrawerOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(0,35,75,0.1)] bg-paper text-navy lg:hidden"
            aria-label="Menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0 flex-1">
            {meta.eyebrow && <p className="eyebrow mb-0.5 hidden sm:flex">{meta.eyebrow}</p>}
            <h1 className="truncate font-display text-xl font-bold leading-tight text-navy lg:text-2xl">
              {meta.title}
            </h1>
            <p className="mt-0.5 hidden truncate text-xs text-ink-soft md:block">
              {meta.subtitle}
            </p>
          </div>

          {/* Recherche : écrans, clients, candidatures, catalogue. ⌘K ou « / ». */}
          <PaletteTrigger
            label="Un client, une candidature, un plat…"
            className="hidden w-72 shrink-0 xl:flex"
          />
          <PaletteIconTrigger className="xl:hidden" />

          {/* Les files et le compte attendent `/me` : leur place est gardée. */}
          {me.isPending ? (
            <>
              <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
              <Skeleton className="h-10 w-16 shrink-0 rounded-full md:w-28" />
            </>
          ) : (
            <>
              {/* Les deux files qui demandent du travail. */}
              <AdminAlertBell />

              <div className="relative">
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-full border border-[rgba(0,35,75,0.1)] bg-paper py-1 pl-1 pr-2.5 transition-colors hover:border-terra"
                >
                  <Avatar
                    url={me.data?.avatarUrl}
                    name={me.data?.fullName ?? user?.name}
                    className="h-8 w-8 text-xs"
                  />
                  <span className="hidden max-w-[110px] truncate text-xs font-semibold text-navy md:inline">
                    {user?.name.split(" ")[0] ?? "Admin"}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-ink-soft" />
                </button>
                {menuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-72 rounded-2xl border border-[rgba(0,35,75,0.08)] bg-paper p-2 shadow-[0_20px_60px_-20px_rgba(0,35,75,0.3)]"
                    onMouseLeave={() => setMenuOpen(false)}
                  >
                    {/* Qui est connecté, à quel titre, et sa photo : c'est ce que
                        disait l'encart de la barre latérale, posé là où on va
                        déjà. La photo se change ici, pas dans un réglage. */}
                    <div className="border-b border-[rgba(0,35,75,0.07)]">
                      <AvatarEditor role={user?.role ?? "Console admin"} />
                    </div>
                    <Link
                      href="/parametres"
                      onClick={() => setMenuOpen(false)}
                      className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-navy hover:bg-cream-soft"
                    >
                      <UserCircle2 className="h-4 w-4 text-terra" /> Mon compte
                    </Link>
                    <Link
                      href="/reglages"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-navy hover:bg-cream-soft"
                    >
                      <Settings className="h-4 w-4 text-terra" /> Réglages du site
                    </Link>
                    <button
                      onClick={logout}
                      className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-[rgba(0,35,75,0.07)] px-3 py-2 pt-2.5 text-sm text-navy hover:bg-cream-soft"
                    >
                      <LogOut className="h-4 w-4 text-terra" /> Déconnexion
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </header>

      {/* Drawer mobile */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-navy/40 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute left-0 top-0 flex h-full w-72 flex-col overflow-y-auto bg-navy text-white">
            <div className="flex items-center justify-between px-5 py-5">
              <Logo variant="light" noel />
              <button
                onClick={() => setDrawerOpen(false)}
                className="hit flex h-9 w-9 items-center justify-center rounded-full bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 px-3 pb-6">
              <SidebarNav onNavigate={() => setDrawerOpen(false)} />
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
