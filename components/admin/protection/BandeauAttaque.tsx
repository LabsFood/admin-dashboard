"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { useProtection } from "@/lib/api/protection";
import { momentComplet } from "./dates";

/** Sur tous les écrans tant que le mode attaque dure : personne ne doit l'oublier. */
export default function BandeauAttaque() {
  const surLaPage = usePathname().startsWith("/protection");
  const mode = useProtection().data?.attackMode;
  if (!mode?.active) return null;
  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-danger-soft px-4 py-2.5 text-[13px] text-danger sm:px-6"
    >
      <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden />
      <p className="min-w-0 flex-1">
        <strong className="font-semibold">Mode attaque activé</strong>
        {mode.until && ` jusqu’au ${momentComplet(mode.until)}`}.
      </p>
      {!surLaPage && (
        <Link
          href="/protection"
          className="-my-2.5 inline-flex min-h-10 items-center font-semibold underline underline-offset-2"
        >
          Ouvrir Protection
        </Link>
      )}
    </div>
  );
}
