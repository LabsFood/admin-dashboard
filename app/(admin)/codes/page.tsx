"use client";

import { useState } from "react";
import Campagnes from "@/components/admin/codes/Campagnes";
import CartesCadeaux from "@/components/admin/codes/CartesCadeaux";
import { ChiffresCartes, ChiffresCodes } from "@/components/admin/codes/Chiffres";
import EnLigne from "@/components/admin/codes/EnLigne";
import Parrainage from "@/components/admin/codes/Parrainage";
import { Tabs } from "@/components/uistacks/tabs";

const ONGLETS = [
  { value: "campagnes", label: "Campagnes" },
  { value: "parrainage", label: "Parrainage" },
  { value: "cartes", label: "Cartes cadeaux" },
];

export default function CodesPage() {
  const [onglet, setOnglet] = useState("campagnes");
  return (
    <div className="space-y-5">
      <EnLigne />
      {onglet === "cartes" ? <ChiffresCartes /> : <ChiffresCodes />}
      <Tabs
        variant="pill"
        label="Codes et cartes"
        value={onglet}
        onValueChange={setOnglet}
        items={ONGLETS}
      />
      {onglet === "campagnes" && <Campagnes />}
      {onglet === "parrainage" && <Parrainage />}
      {onglet === "cartes" && <CartesCadeaux />}
    </div>
  );
}
