"use client";

import { useId, useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import Drawer from "@/components/ui/Drawer";
import { useToast } from "@/components/ui/Toaster";
import { Button } from "@/components/uistacks/button";
import { IconButton } from "@/components/uistacks/icon-button";
import {
  useSaveReferralRates,
  type ReferralPeriod,
  type ReferralRatesView,
  type ReferralTarget,
} from "@/lib/api/codes";
import { adminErrorMessage } from "@/lib/api/errors";
import { aujourdhui, centiemes, enTexte, jourLong, pourcent, PROFITEURS, TAUX } from "./outils";
import { Champ, Obligatoire, Selection } from "./pieces";

/** La borne de l'API : la moitié. */
const MAXIMUM = 5_000;
const lireTaux = (saisie: string) => {
  const bps = centiemes(saisie);
  return bps !== null && bps <= MAXIMUM ? bps : null;
};

/** Le taux habituel d'un parrainage et ses périodes ; ou une période de plus. */
export default function TauxParrainage({
  taux,
  depart,
  nouvellePeriode,
  onClose,
}: {
  taux: ReferralRatesView;
  depart: ReferralTarget;
  /** Ouvert par « Programmer une période » : on choisit qui, et le taux habituel ne bouge pas. */
  nouvellePeriode: boolean;
  onClose: () => void;
}) {
  const toast = useToast();
  const enregistrer = useSaveReferralRates();
  const formulaire = useId();
  const [qui, setQui] = useState(depart);
  const [habituel, setHabituel] = useState(enTexte(taux.usual[depart]));
  const [periodes, setPeriodes] = useState(taux.periods);
  const [bps, setBps] = useState("");
  const [du, setDu] = useState("");
  const [au, setAu] = useState("");
  const [envoye, setEnvoye] = useState(false);

  const auj = aujourdhui();
  const siennes = periodes.filter((p) => p.target === qui && p.to >= auj);
  const usuel = lireTaux(habituel);
  const nouveau = lireTaux(bps);

  const chevauche = siennes.some((p) => du && au && p.from <= au && p.to >= du);
  const erreurs = nouvellePeriode
    ? {
        bps: nouveau === null && `De 0 à ${pourcent(MAXIMUM)}.`,
        du: !du ? "Choisissez le premier jour." : chevauche && "Une période existe déjà à ces dates.",
        au: !au ? "Choisissez le dernier jour." : (au < du || au < auj) && "Trop tôt.",
        habituel: false as const,
      }
    : {
        bps: false as const,
        du: false as const,
        au: false as const,
        habituel: usuel === null && `De 0 à ${pourcent(MAXIMUM)}.`,
      };
  const voir = (e: string | false) => (envoye ? e : false);

  const envoyer = (e: FormEvent) => {
    e.preventDefault();
    setEnvoye(true);
    if (Object.values(erreurs).some(Boolean) || enregistrer.isPending) return;
    const ajoutee: ReferralPeriod[] = nouvellePeriode
      ? [{ target: qui, bps: nouveau!, from: du, to: au }]
      : [];
    enregistrer.mutate(
      {
        usual: nouvellePeriode ? taux.usual : { ...taux.usual, [qui]: usuel! },
        // Les périodes passées n'ont plus d'effet : la réservation garde son taux.
        periods: [...periodes.filter((p) => p.to >= auj), ...ajoutee],
      },
      {
        onSuccess: () => {
          toast.success(nouvellePeriode ? "Période programmée" : "Taux enregistré");
          onClose();
        },
      },
    );
  };

  return (
    <Drawer
      open
      onClose={onClose}
      eyebrow="Parrainage"
      title={nouvellePeriode ? "Programmer une période" : PROFITEURS[qui].qui}
      footer={
        <div className="space-y-3">
          {enregistrer.error && (
            <p role="alert" className="text-[13px] text-danger">
              {adminErrorMessage(enregistrer.error)}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" form={formulaire} loading={enregistrer.isPending}>
              {nouvellePeriode ? "Programmer" : "Enregistrer"}
            </Button>
          </div>
        </div>
      }
    >
      <form id={formulaire} noValidate onSubmit={envoyer} className="space-y-4">
        <Obligatoire />
        {nouvellePeriode ? (
          <>
            <Selection
              label="Qui en profite"
              requis
              value={qui}
              onChange={setQui}
              options={TAUX.map((id) => ({ id, label: PROFITEURS[id].qui }))}
            />
            <Champ
              label="Taux pendant la période"
              required
              inputMode="decimal"
              unite="%"
              value={bps}
              onChange={setBps}
              aide={`Taux habituel : ${pourcent(taux.usual[qui])}. ${PROFITEURS[qui].surQuoi}.`}
              erreur={voir(erreurs.bps)}
            />
            <div className="grid grid-cols-2 items-start gap-3">
              <Champ label="Du" required type="date" value={du} onChange={setDu} erreur={voir(erreurs.du)} />
              <Champ
                label="Au"
                required
                type="date"
                min={du || auj}
                value={au}
                onChange={setAu}
                erreur={voir(erreurs.au)}
              />
            </div>
          </>
        ) : (
          <Champ
            label="Taux habituel"
            required
            inputMode="decimal"
            unite="%"
            value={habituel}
            onChange={setHabituel}
            aide={`${PROFITEURS[qui].surQuoi}. Vaut pour les prochaines réservations.`}
            erreur={voir(erreurs.habituel)}
          />
        )}
        {siennes.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs font-semibold text-navy">Périodes programmées</p>
            <ul className="card divide-y divide-[rgba(0,35,75,0.08)] px-4">
              {siennes.map((p) => (
                <li key={p.from} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-[13px] text-ink-mid">
                    <span className="block font-semibold tabular-nums text-navy">{pourcent(p.bps)}</span>
                    {jourLong(p.from)} au {jourLong(p.to)}
                  </span>
                  {!nouvellePeriode && (
                    <IconButton
                      size="sm"
                      aria-label={`Retirer la période du ${jourLong(p.from)}`}
                      onClick={() => setPeriodes((l) => l.filter((x) => x !== p))}
                    >
                      <Trash2 />
                    </IconButton>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </form>
    </Drawer>
  );
}
