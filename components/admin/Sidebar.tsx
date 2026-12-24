"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Settings } from "lucide-react";
import Logo from "./Logo";
import { SidebarNav, isNavActive } from "./SidebarNav";
import { SETTINGS_ITEM } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { useMe } from "@/lib/api/me";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";

/*
 * La barre latérale (07/12) : le menu, puis en pied le compte, les paramètres
 * et la déconnexion. « Nouvelle session » est retiré le 06/12 : une session se
 * réserve côté client, la console n'en crée pas.
 */
export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const me = useMe();

  const handleLogout = () => {
    signOut();
    router.replace("/login");
  };

  const reglages = isNavActive(pathname, SETTINGS_ITEM.href);

  return (
    <aside className="sticky top-4 my-4 ml-4 hidden h-[calc(100vh-2rem)] w-72 shrink-0 lg:flex">
      <div className="flex h-full w-full flex-col overflow-hidden rounded-2xl bg-navy text-white">
        <div className="px-5 pb-5 pt-5">
          <Logo variant="light" noel />
        </div>

        <nav className="scroll-thin flex-1 overflow-y-auto px-3 pb-2">
          <SidebarNav />
        </nav>

        <div className="mx-3 flex items-center gap-2 border-t border-white/10 px-2 py-3">
          {me.isPending ? (
            <>
              <Skeleton className="h-8 w-8 shrink-0 rounded-full bg-white/10" />
              <div className="flex-1">
                <Skeleton className="h-3.5 w-20 bg-white/10" />
              </div>
            </>
          ) : (
            <>
              <Avatar
                url={me.data?.avatarUrl}
                name={me.data?.fullName ?? user?.name}
                className="h-8 w-8 bg-white/10 text-xs"
              />
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-white/85">
                {user?.name.split(" ")[0] ?? "Admin"}
              </span>
            </>
          )}
          <Link
            href={SETTINGS_ITEM.href}
            aria-label={SETTINGS_ITEM.label}
            title={SETTINGS_ITEM.label}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg transition-colors",
              reglages ? "bg-terra text-white" : "text-white/55 hover:bg-white/[0.07] hover:text-white",
            )}
          >
            <Settings className="h-4 w-4" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Déconnexion"
            title="Déconnexion"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/55 transition-colors hover:bg-white/[0.07] hover:text-white"
          >
            <LogOut className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </aside>
  );
}
