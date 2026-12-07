"use client";

import { Signalements } from "@/components/admin/reservations/Signalements";

/* ─────────────────────────────────────────────────────────────────────────────
   Les signalements des batch cookers, en tête du menu (07/12).

   Le même écran que l'onglet « Signalées » des réservations, qui reste : on
   y arrive aussi depuis la liste des prestations.
   ───────────────────────────────────────────────────────────────────────────── */

export default function SignalementsPage() {
  return <Signalements />;
}
