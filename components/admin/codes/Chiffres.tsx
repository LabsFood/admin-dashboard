"use client";

import { ChefHat, Gift, Tag, TrendingDown, Users } from "lucide-react";
import StatCard from "@/components/ui/StatCard";
import { useGiftCardStats, usePromoStats } from "@/lib/api/codes";
import { euros, jourMois } from "./outils";

/* Les chiffres au-dessus des onglets. Une lecture ratée affiche « — », la liste reste utilisable. */

export function ChiffresCodes() {
  const { data: s, isPending } = usePromoStats();
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        Icon={Tag}
        label="Codes utilisés"
        value={s?.codesUsed ?? "—"}
        sub={s && `depuis le ${jourMois(s.since)}`}
        tone="terra"
        loading={isPending}
      />
      <StatCard
        Icon={Users}
        label="Nouveaux clients"
        value={s?.newClients ?? "—"}
        sub="venus avec un code"
        tone="teal"
        loading={isPending}
      />
      <StatCard
        Icon={ChefHat}
        label="Nouveaux batch cookers"
        value={s?.newChefs ?? "—"}
        sub="venus avec un code"
        tone="navy"
        loading={isPending}
      />
      <StatCard
        Icon={TrendingDown}
        label="Coût des réductions"
        value={s ? euros(s.costHtCents) : "—"}
        sub="HT, pris sur la commission"
        tone="warning"
        loading={isPending}
      />
    </div>
  );
}

export function ChiffresCartes() {
  const { data: s, isPending } = useGiftCardStats();
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard
        Icon={Gift}
        label="Cartes vendues"
        value={s?.sold.count ?? "—"}
        sub={s && `${euros(s.sold.amountTtcCents)} TTC`}
        tone="terra"
        loading={isPending}
      />
      <StatCard
        Icon={Tag}
        label="Solde à servir"
        value={s ? euros(s.toServe.balanceCents) : "—"}
        sub={s && `${s.toServe.count} ${s.toServe.count > 1 ? "cartes actives" : "carte active"}`}
        tone="navy"
        loading={isPending}
      />
      <StatCard
        Icon={TrendingDown}
        label="Expire sous 30 jours"
        value={s ? euros(s.expiring.balanceCents) : "—"}
        sub={s && `${s.expiring.count} ${s.expiring.count > 1 ? "cartes" : "carte"}`}
        tone="warning"
        loading={isPending}
      />
    </div>
  );
}
