"use client";

import { useState } from "react";
import { CalendarRange, CreditCard, Flame, Loader2, ShoppingBasket } from "lucide-react";
import { Courses } from "@/components/admin/reglages/Courses";
import { Paiements } from "@/components/admin/reglages/Paiements";
import { Recettes } from "@/components/admin/reglages/Recettes";
import { Reservations } from "@/components/admin/reglages/Reservations";
import { useReglages } from "@/components/admin/reglages/useReglages";
import { Tabs } from "@/components/uistacks/tabs";

const ONGLETS = [
  { value: "reservations", label: "Réservations", icon: <CalendarRange className="h-4 w-4" aria-hidden /> },
  { value: "courses", label: "Courses", icon: <ShoppingBasket className="h-4 w-4" aria-hidden /> },
  { value: "paiements", label: "Paiements", icon: <CreditCard className="h-4 w-4" aria-hidden /> },
  { value: "recettes", label: "Recettes", icon: <Flame className="h-4 w-4" aria-hidden /> },
];

/** Les réglages du site (maquette validée le 01/01/2027) : une saisie et un bouton pour toute la page. */
export default function ReglagesPage() {
  const [onglet, setOnglet] = useState("reservations");
  const r = useReglages();
  const n = r.changements;
  return (
    <div className="space-y-5">
      <Tabs
        variant="pill"
        label="Réglages du site"
        value={onglet}
        onValueChange={setOnglet}
        items={ONGLETS}
      />
      {onglet === "reservations" && <Reservations r={r} />}
      {onglet === "courses" && <Courses r={r} />}
      {onglet === "paiements" && <Paiements r={r} />}
      {onglet === "recettes" && <Recettes r={r} />}
      {n > 0 && (
        <section
          aria-label="Modifications en cours"
          className="sticky bottom-24 z-20 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-navy px-5 py-3 text-white lg:bottom-4"
        >
          <div aria-live="polite">
            <p className="text-sm font-semibold">
              {n > 1 ? `${n} réglages modifiés, pas encore enregistrés` : "1 réglage modifié, pas encore enregistré"}
            </p>
            {(r.probleme ?? r.echec) && <p className="text-xs text-terra-pale">{r.probleme ?? r.echec}</p>}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={r.annuler}
              disabled={r.envoi}
              className="btn text-white hover:bg-white/10"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={() => void r.enregistrer()}
              disabled={r.envoi || r.probleme !== null}
              className="btn btn-primary"
            >
              {r.envoi && <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden />}
              Enregistrer
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
