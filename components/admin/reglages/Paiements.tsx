"use client";

import { Percent } from "lucide-react";
import { useChefTierNames } from "@/lib/api/admin";
import { CHEF_TIERS } from "@/lib/api/chefs";
import { usePricingRules } from "@/lib/api/quotes";
import { Carte, Jauge, Ligne, Lu, Pilules } from "./pieces";
import { BORNES, ecrireNombre, reverseCesu, tauxDuPalier } from "./regles";
import type { EtatReglages } from "./useReglages";

const EXEMPLE_CENTS = 15_000;

const euros = (cents: number) =>
  (cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

/* Le tableau passe en fiches empilées sur téléphone : quatre colonnes n'y tiennent pas. */
const EN_FICHES =
  "max-md:[&_td]:block max-md:[&_td]:border-0 max-md:[&_td]:px-5 max-md:[&_td]:py-1.5 max-md:[&_tbody_tr]:block max-md:[&_tbody_tr]:border-t max-md:[&_tbody_tr]:py-2 max-md:[&_thead]:hidden";

/** Les frais CESU : un taux par défaut, et un taux propre à un palier si on le souhaite. */
export function Paiements({ r }: { r: EtatReglages }) {
  const noms = useChefTierNames();
  const regles = usePricingRules();
  const tva = regles.data?.saleVatRateBps;
  const exemple = tva === undefined ? null : reverseCesu(EXEMPLE_CENTS, tva, 0, 0);

  return (
    <Carte
      titre="Frais CESU"
      Icon={Percent}
      aide="Supportés par le batch cooker sur la part payée en CESU, après la commission. Le client ne paie jamais plus."
    >
      <Lu lecture={r.lectures.cesu} valeur={r.valeur("cesu")} lignes={5}>
        {(cesu) => (
          <>
            <Ligne
              nom="Taux par défaut"
              detail="Pour tout palier sans taux propre"
              modifie={cesu.defaultBps !== r.lu("cesu")?.defaultBps}
            >
              <Jauge
                label="Taux par défaut"
                value={cesu.defaultBps}
                onChange={(v) => r.changer("cesu", { ...cesu, defaultBps: v })}
                borne={BORNES.cesuBps}
                pas={50}
                echelle={100}
                unite="%"
              />
            </Ligne>
            <div className="hairline overflow-x-auto border-t">
              <table
                className={`table [&_tr>*:first-child]:pl-5 [&_tr>*:last-child]:pr-5 ${EN_FICHES}`}
              >
                <thead>
                  <tr>
                    <th>Palier</th>
                    <th>Taux appliqué</th>
                    <th className="w-[38%]">Réglage</th>
                    <th className="!text-right">Reversé sur {EXEMPLE_CENTS / 100} € TTC</th>
                  </tr>
                </thead>
                <tbody>
                  {CHEF_TIERS.map((palier, i) => {
                    const nom = noms.data?.labels[palier] ?? `Palier ${i + 1}`;
                    const propre = cesu.byTier[palier];
                    const taux = propre ?? cesu.defaultBps;
                    const commission = noms.data?.rules?.[palier].commissionBps;
                    const net =
                      tva !== undefined && commission !== undefined && Number.isFinite(taux)
                        ? euros(reverseCesu(EXEMPLE_CENTS, tva, commission, taux).net)
                        : "—";
                    return (
                      <tr key={palier}>
                        <td>
                          <span className="block font-semibold text-navy">{nom}</span>
                          {commission !== undefined && (
                            <span className="block whitespace-nowrap text-xs text-ink-soft">
                              Commission {ecrireNombre(commission, 100)} %
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap md:[&>div]:flex-nowrap">
                          <Pilules
                            label={`Taux appliqué au palier ${nom}`}
                            value={propre === undefined ? "defaut" : "propre"}
                            onChange={(v) =>
                              r.changer(
                                "cesu",
                                tauxDuPalier(
                                  cesu,
                                  palier,
                                  v === "defaut" ? null : (r.lu("cesu")?.byTier[palier] ?? cesu.defaultBps),
                                ),
                              )
                            }
                            options={[
                              { valeur: "defaut", nom: "Par défaut" },
                              { valeur: "propre", nom: "Taux propre" },
                            ]}
                          />
                        </td>
                        <td>
                          {propre === undefined ? (
                            <span className="text-ink-soft">
                              {ecrireNombre(cesu.defaultBps, 100)} %, comme le taux par défaut
                            </span>
                          ) : (
                            <Jauge
                              label={`Taux du palier ${nom}`}
                              value={propre}
                              onChange={(v) => r.changer("cesu", tauxDuPalier(cesu, palier, v))}
                              borne={BORNES.cesuBps}
                              pas={50}
                              echelle={100}
                              unite="%"
                              rappel={false}
                            />
                          )}
                        </td>
                        <td className="whitespace-nowrap font-mono font-semibold text-navy md:text-right">
                          <span className="font-sans text-xs font-normal text-ink-mid md:hidden">
                            Reversé sur {EXEMPLE_CENTS / 100} € TTC :{" "}
                          </span>
                          {net}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {exemple && tva !== undefined && (
              <p className="hairline border-t px-5 py-3.5 text-xs text-ink-mid">
                {euros(EXEMPLE_CENTS)} TTC, soit {euros(exemple.ht)} HT et {euros(exemple.tva)} de TVA à{" "}
                {ecrireNombre(tva, 100)} %. Du HT, on retire la commission du palier, puis les frais CESU.
              </p>
            )}
          </>
        )}
      </Lu>
    </Carte>
  );
}
