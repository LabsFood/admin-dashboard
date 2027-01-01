"use client";

import { useState } from "react";
import { Check, Loader2, Save } from "lucide-react";
import InfoPopover from "@/components/ui/InfoPopover";
import {
  GRID_TIERS,
  useSetChefTierGrid,
  useSetChefTierNames,
  type GridTier,
  type TierGridSetting,
  type TierPrice,
} from "@/lib/api/admin";
import { CHEF_TIERS, type ChefTier } from "@/lib/api/chefs";
import { adminErrorMessage } from "@/lib/api/errors";
import Champ from "./Champ";
import EtatGrille from "./EtatGrille";
import {
  batchCookers,
  BORNES,
  centiemes,
  CHAMPS_PRIX,
  detailTtc,
  estCommission,
  euros,
  jours,
  lire,
  mensuelTropBas,
  nomsComplets,
  pourcent,
  versBrouillon,
  versGrille,
  type Brouillon,
} from "./saisie";

const COLONNES: Record<keyof TierPrice, string> = {
  showcaseCommissionBps: "Clients vitrine",
  ownClientCommissionBps: "Ses clients",
  committedMonthlyTtcCents: "Engagé 12 mois",
  monthlyTtcCents: "Sans engagement",
};

const AideCommission = () => (
  <InfoPopover label="Quelle commission s'applique ?">
    « Clients vitrine » : venus par Lab’s Food. « Ses clients » : amenés par le batch cooker,
    à indiquer sur sa fiche. De 5 à 50 %.
  </InfoPopover>
);

const AideAbonnement = () => (
  <InfoPopover label="Les abonnements sont-ils prélevés ?">
    Oui, chaque mois par carte, quand le batch cooker choisit un palier payant dans son
    espace. Il garde le prix du jour où il s&apos;abonne.
  </InfoPopover>
);

/** La grille des paliers : noms, commissions, abonnements, bienvenue et TVA. */
export default function GrillePaliers({ grille }: { grille: TierGridSetting }) {
  const enregistrerGrille = useSetChefTierGrid();
  const enregistrerNoms = useSetChefTierNames();
  const [brouillon, setBrouillon] = useState<Brouillon | null>(null);
  const [enregistre, setEnregistre] = useState(false);

  const b = brouillon ?? versBrouillon(grille);
  const envoi = versGrille(b, grille.active);
  const tva = centiemes(b.tva, BORNES.tva);
  const enCours = enregistrerGrille.isPending || enregistrerNoms.isPending;
  const erreur = enregistrerGrille.error ?? enregistrerNoms.error;

  const changer = (suite: Partial<Brouillon>) => {
    setEnregistre(false);
    setBrouillon({ ...b, ...suite });
  };

  async function enregistrer() {
    if (!envoi) return;
    enregistrerNoms.reset();
    enregistrerGrille.reset();
    try {
      await enregistrerGrille.mutateAsync(envoi);
      if (CHEF_TIERS.some((t) => b.noms[t].trim() !== grille.labels[t])) {
        await enregistrerNoms.mutateAsync(
          Object.fromEntries(CHEF_TIERS.map((t) => [t, b.noms[t].trim()])) as Record<
            ChefTier,
            string
          >,
        );
      }
      setBrouillon(null);
      setEnregistre(true);
    } catch {
      // L'erreur se lit sous le bouton ; la saisie reste en place.
    }
  }

  const nom = (t: ChefTier) => (
    <>
      <input
        aria-label={`Nom du palier ${CHEF_TIERS.indexOf(t) + 1}`}
        value={b.noms[t]}
        maxLength={40}
        aria-invalid={!b.noms[t].trim() || undefined}
        onChange={(e) => changer({ noms: { ...b.noms, [t]: e.target.value } })}
        className="input-base font-semibold text-navy md:w-40"
      />
      <span className="mt-1 block text-[11px] text-ink-soft">
        {batchCookers(grille.chefCounts[t])}
      </span>
    </>
  );

  const champ = (t: GridTier, c: keyof TierPrice) => {
    const v = lire(c, b.prix[t][c]);
    const bas = c === "monthlyTtcCents" && mensuelTropBas(b, t);
    const sous = estCommission(c)
      ? v === null
        ? "5 à 50 %"
        : undefined
      : v === null
        ? "0 à 1 000 €"
        : bas
          ? "Moins cher qu'engagé"
          : v === 0
            ? "Gratuit"
            : tva === null
              ? undefined
              : `${euros(detailTtc(v, tva).ht)} HT + TVA ${euros(detailTtc(v, tva).tva)}`;
    return (
      <Champ
        label={`${b.noms[t]}, ${estCommission(c) ? "commission" : "abonnement TTC"}, ${COLONNES[c]}`}
        value={b.prix[t][c]}
        onChange={(saisie) =>
          changer({ prix: { ...b.prix, [t]: { ...b.prix[t], [c]: saisie } } })
        }
        unite={estCommission(c) ? "%" : "€"}
        invalide={v === null || bas}
        sous={sous}
      />
    );
  };

  const palier4 = (
    <>
      Pas encore défini : commission de la plateforme, {pourcent(grille.platformCommissionBps)}.
    </>
  );

  return (
    <div className="space-y-5">
      <EtatGrille grille={grille} modifiee={brouillon !== null} />

      {/* Grand écran : un tableau. Téléphone : une carte par palier. */}
      <section className="card hidden overflow-x-auto md:block">
        <table className="table">
          <thead>
            <tr>
              <th rowSpan={2} className="align-bottom">
                Palier
              </th>
              <th colSpan={2} style={{ borderBottom: 0, paddingBottom: 0 }}>
                <span className="flex items-center gap-1">
                  Commission <AideCommission />
                </span>
              </th>
              <th colSpan={2} style={{ borderBottom: 0, paddingBottom: 0 }}>
                <span className="flex items-center gap-1">
                  Abonnement TTC par mois <AideAbonnement />
                </span>
              </th>
            </tr>
            <tr>
              {CHAMPS_PRIX.map((c) => (
                <th key={c} style={{ textTransform: "none", letterSpacing: 0 }}>
                  {COLONNES[c]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {GRID_TIERS.map((t) => (
              <tr key={t}>
                <td style={{ verticalAlign: "top" }}>{nom(t)}</td>
                {CHAMPS_PRIX.map((c) => (
                  <td
                    key={c}
                    style={{ verticalAlign: "top", width: estCommission(c) ? 135 : 205 }}
                  >
                    {champ(t, c)}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td style={{ verticalAlign: "top" }}>{nom("tier_4")}</td>
              <td colSpan={4} className="text-[13px] text-ink-mid">
                {palier4}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <div className="space-y-4 md:hidden">
        {GRID_TIERS.map((t) => (
          <section key={t} className="card space-y-3 p-5">
            <div>{nom(t)}</div>
            <p className="flex items-center gap-1 text-[13px] font-semibold text-navy">
              Commission <AideCommission />
            </p>
            <div className="grid grid-cols-2 gap-3">
              {CHAMPS_PRIX.filter(estCommission).map((c) => (
                <div key={c}>
                  <span className="field-label">{COLONNES[c]}</span>
                  {champ(t, c)}
                </div>
              ))}
            </div>
            <p className="flex items-center gap-1 text-[13px] font-semibold text-navy">
              Abonnement TTC par mois <AideAbonnement />
            </p>
            {CHAMPS_PRIX.filter((c) => !estCommission(c)).map((c) => (
              <div key={c}>
                <span className="field-label">{COLONNES[c]}</span>
                {champ(t, c)}
              </div>
            ))}
          </section>
        ))}
        <section className="card space-y-2 p-5">
          <div>{nom("tier_4")}</div>
          <p className="text-[13px] text-ink-mid">{palier4}</p>
        </section>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 flex items-center gap-1.5 font-display text-base font-bold text-navy">
            Offre de bienvenue
            <InfoPopover label="Comment marche l'offre de bienvenue ?">
              Pendant ces jours, le batch cooker paie au plus cette commission. Si celle de son
              palier est plus basse, elle s&apos;applique. 0 jour : pas d&apos;offre.
            </InfoPopover>
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="field-label">Durée</span>
              <Champ
                label="Durée de l'offre de bienvenue, en jours"
                value={b.jours}
                onChange={(v) => changer({ jours: v })}
                unite="j"
                invalide={jours(b.jours) === null}
                sous={jours(b.jours) === null ? "0 à 365 jours" : undefined}
              />
            </div>
            <div>
              <span className="field-label">Commission</span>
              <Champ
                label="Commission de bienvenue"
                value={b.bienvenue}
                onChange={(v) => changer({ bienvenue: v })}
                unite="%"
                invalide={centiemes(b.bienvenue, BORNES.commission) === null}
                sous={
                  centiemes(b.bienvenue, BORNES.commission) === null ? "5 à 50 %" : undefined
                }
              />
            </div>
          </div>
          <p className="mt-2 text-xs text-ink-soft">
            Dès l&apos;approbation de la candidature, quel que soit le palier.
          </p>
        </section>

        <section className="card p-5">
          <h2 className="mb-3 flex items-center gap-1.5 font-display text-base font-bold text-navy">
            TVA des abonnements
            <InfoPopover label="À quoi s'applique ce taux ?">
              Aux abonnements seulement, pas aux prestations des clients.
            </InfoPopover>
          </h2>
          <div className="w-1/2 pr-1.5">
            <span className="field-label">Taux</span>
            <Champ
              label="Taux de TVA des abonnements"
              value={b.tva}
              onChange={(v) => changer({ tva: v })}
              unite="%"
              invalide={tva === null}
              sous={tva === null ? "0 à 30 %" : undefined}
            />
          </div>
          <p className="mt-2 text-xs text-ink-soft">
            Les prix se saisissent TTC ; le HT et la TVA s&apos;en déduisent.
          </p>
        </section>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={enregistrer}
          disabled={!brouillon || !envoi || !nomsComplets(b) || enCours}
          className="btn btn-primary"
        >
          {enCours ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Save className="h-4 w-4" aria-hidden />
          )}
          Enregistrer les paliers
        </button>
        {erreur ? (
          <p role="alert" className="text-xs text-danger">
            {adminErrorMessage(erreur)}
          </p>
        ) : enregistre ? (
          <p role="status" className="flex items-center gap-1.5 text-xs text-success">
            <Check className="h-3.5 w-3.5" aria-hidden /> Paliers enregistrés.
          </p>
        ) : (
          <p className="text-xs text-ink-mid">
            S&apos;applique aux prochaines réservations et offres. Celles déjà faites gardent
            leur commission.
          </p>
        )}
      </div>
    </div>
  );
}
