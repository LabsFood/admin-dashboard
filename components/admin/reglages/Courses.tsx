"use client";

import { useState } from "react";
import { MailCheck, ShoppingBasket, Zap } from "lucide-react";
import { Carte, Interrupteur, Jauge, Ligne, Lu, Nombre, Pilules } from "./pieces";
import { BORNES, type Courses as ValeursCourses } from "./regles";
import type { EtatReglages } from "./useReglages";

export function Courses({ r }: { r: EtatReglages }) {
  const lecture = r.lectures.courses;
  const valeur = r.valeur("courses");
  const lu = r.lu("courses");
  const modifie = (cle: keyof ValeursCourses) => !!valeur && valeur[cle] !== lu?.[cle];
  const changer = (champs: Partial<ValeursCourses>) => valeur && r.changer("courses", { ...valeur, ...champs });

  return (
    <>
      <Carte titre="Montants" Icon={ShoppingBasket}>
        <Lu lecture={lecture} valeur={valeur} lignes={2}>
          {(c) => (
            <>
              <Ligne
                nom="Budget Courses"
                detail="Réservé sur la carte 48 h avant la séance"
                aide="Le même pour tous les clients. Une réservation garde le budget du jour où sa carte a été enregistrée."
                modifie={modifie("budgetMaxCents")}
              >
                <Jauge
                  label="Budget Courses"
                  value={c.budgetMaxCents}
                  onChange={(v) => changer({ budgetMaxCents: v })}
                  borne={BORNES.budgetMaxCents}
                  maxJauge={30_000}
                  pas={500}
                  echelle={100}
                  unite="€"
                />
              </Ligne>
              <Ligne
                nom="Forfait courses conseillé"
                detail="Affiché au batch cooker, jamais imposé"
                modifie={modifie("recommendedShoppingFeeMinCents")}
              >
                <Jauge
                  label="Forfait courses conseillé"
                  value={c.recommendedShoppingFeeMinCents}
                  onChange={(v) => changer({ recommendedShoppingFeeMinCents: v })}
                  borne={BORNES.recommendedShoppingFeeMinCents}
                  maxJauge={5_000}
                  pas={100}
                  echelle={100}
                  unite="€"
                />
              </Ligne>
            </>
          )}
        </Lu>
      </Carte>

      <Carte titre="Confirmation par le client" Icon={MailCheck}>
        <Lu lecture={lecture} valeur={valeur} lignes={2}>
          {(c) => (
            <>
              <Ligne
                nom="Temps laissé pour annuler"
                detail="Entre le message et l’heure limite, au moins"
                modifie={modifie("minCancelNoticeMinutes")}
              >
                <Delai
                  minutes={c.minCancelNoticeMinutes}
                  onChange={(v) => changer({ minCancelNoticeMinutes: v })}
                />
              </Ligne>
              <Ligne
                nom="Le silence vaut confirmation"
                detail={
                  c.silenceConfirms ? "Sans réponse, les courses sont confirmées" : "Le client doit confirmer lui-même"
                }
                aide="À n’allumer qu’après validation de l’article 8 par le juridique. Allumé, il faut aussi que l’e-mail ait bien été remis."
                modifie={modifie("silenceConfirms")}
              >
                <Interrupteur
                  label="Le silence vaut confirmation"
                  on={c.silenceConfirms}
                  onChange={(v) => changer({ silenceConfirms: v })}
                />
              </Ligne>
            </>
          )}
        </Lu>
      </Carte>

      <Carte
        titre="Versement instantané au batch cooker"
        Icon={Zap}
        aide="Une option qu’il choisit ; les frais sont à sa charge."
      >
        <Lu lecture={lecture} valeur={valeur} lignes={2}>
          {(c) => (
            <>
              <Ligne nom="Frais" detail="Sur le montant versé" modifie={modifie("instantPayoutFeeBps")}>
                <Jauge
                  label="Frais du versement instantané"
                  value={c.instantPayoutFeeBps}
                  onChange={(v) => changer({ instantPayoutFeeBps: v })}
                  borne={BORNES.instantPayoutFeeBps}
                  pas={10}
                  echelle={100}
                  unite="%"
                />
              </Ligne>
              <Ligne
                nom="Minimum"
                detail="Prélevé si le pourcentage donne moins"
                modifie={modifie("instantPayoutFeeMinCents")}
              >
                <Jauge
                  label="Frais minimum du versement instantané"
                  value={c.instantPayoutFeeMinCents}
                  onChange={(v) => changer({ instantPayoutFeeMinCents: v })}
                  borne={BORNES.instantPayoutFeeMinCents}
                  pas={10}
                  echelle={100}
                  unite="€"
                />
              </Ligne>
            </>
          )}
        </Lu>
      </Carte>
    </>
  );
}

const DELAIS = [
  { valeur: 30, nom: "30 min" },
  { valeur: 60, nom: "1 h" },
  { valeur: 120, nom: "2 h" },
  { valeur: 240, nom: "4 h" },
  { valeur: 720, nom: "12 h" },
  { valeur: 1_440, nom: "24 h" },
];
const AUTRE = -1;

/** Les délais courants en pilules ; « Autre » ouvre la case, en minutes. */
function Delai({ minutes, onChange }: { minutes: number; onChange: (v: number) => void }) {
  const [libre, setLibre] = useState(false);
  const autre = libre || !DELAIS.some((d) => d.valeur === minutes);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Pilules
        label="Temps laissé pour annuler"
        value={autre ? AUTRE : minutes}
        onChange={(v) => {
          setLibre(v === AUTRE);
          if (v !== AUTRE) onChange(v);
        }}
        options={[...DELAIS, { valeur: AUTRE, nom: "Autre" }]}
      />
      {autre && (
        <Nombre
          label="Temps laissé pour annuler, en minutes"
          value={minutes}
          onChange={onChange}
          borne={BORNES.minCancelNoticeMinutes}
          unite="min"
        />
      )}
    </div>
  );
}
