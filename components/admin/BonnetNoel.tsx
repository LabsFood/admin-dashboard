"use client";

import { useSyncExternalStore } from "react";

/* ─────────────────────────────────────────────────────────────────────────────
   Le bonnet de Noël de la mascotte (menu de la console, fêtes 2026).

   Il prend la place de la toque : le logo officiel n'est pas modifié, `Logo`
   masque la moitié haute de l'image et pose ce dessin par-dessus. Le repère
   (700 × 791) est celui de `LogoOrange.png`, les deux se superposent à toute
   taille. Décoratif : le texte de remplacement du logo suffit.
   ───────────────────────────────────────────────────────────────────────────── */

/** Du 3 décembre au 6 janvier inclus, heure de Paris. */
const DEBUT = Date.parse("2026-12-03T00:00:00+01:00");
const FIN = Date.parse("2027-01-07T00:00:00+01:00");

const jamais = () => () => {};
const pendantLesFetes = () => Date.now() >= DEBUT && Date.now() < FIN;

/** Les pages sont prérendues : la date se lit dans le navigateur, pas au build. */
export function useFetes(): boolean {
  return useSyncExternalStore(jamais, pendantLesFetes, () => false);
}

export default function BonnetNoel() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 700 791"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
    >
      <path
        d="M150 320 C165 170 270 35 420 28 C540 22 630 95 648 205 C612 165 575 152 535 168 C580 215 602 265 612 320 Z"
        fill="#D0202E"
        stroke="#8E1020"
        strokeWidth="10"
        strokeLinejoin="round"
      />
      <path
        d="M300 300 C315 210 370 120 455 85"
        fill="none"
        stroke="#A51423"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <g fill="#FFFFFF" stroke="#C9D3DC" strokeWidth="10">
        <circle cx="648" cy="232" r="50" />
        <rect x="108" y="290" width="568" height="96" rx="48" />
      </g>
    </svg>
  );
}
