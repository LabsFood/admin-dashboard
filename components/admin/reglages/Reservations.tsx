"use client";

import { Globe, Repeat } from "lucide-react";
import { Interrupteurs } from "@/components/admin/codes/EnLigne";
import { Carte, Jauge, Ligne, Lu } from "./pieces";
import { BORNES, type Calendrier } from "./regles";
import type { EtatReglages } from "./useReglages";

const DELAIS = [
  { cle: "horizonWeeks", nom: "Créneaux gardés d’avance", detail: "Réservés dans l’agenda du batch cooker", unite: "sem." },
  { cle: "confirmDays", nom: "Confirmation demandée", detail: "Jours avant la session", unite: "jours" },
  { cle: "remindDays", nom: "Rappel au client", detail: "S’il n’a pas répondu", unite: "jours" },
  { cle: "releaseDays", nom: "Créneau libéré", detail: "Toujours sans réponse", unite: "jours" },
] as const;

export function Reservations({ r }: { r: EtatReglages }) {
  return (
    <>
      <Carte
        titre="En ligne sur le site"
        Icon={Globe}
        aide="Un interrupteur s’applique tout de suite ; éteindre demande une confirmation."
      >
        <Interrupteurs sessions />
      </Carte>
      <Carte
        titre="Calendrier des sessions régulières"
        Icon={Repeat}
        aide="Le client confirme chaque session. Sans réponse, son créneau est libéré sans frais."
      >
        <Lu lecture={r.lectures.calendrier} valeur={r.valeur("calendrier")} lignes={5}>
          {(c) => (
            <>
              <Frise calendrier={c} />
              {DELAIS.map(({ cle, nom, detail, unite }) => (
                <Ligne key={cle} nom={nom} detail={detail} modifie={c[cle] !== r.lu("calendrier")?.[cle]}>
                  <Jauge
                    label={nom}
                    value={c[cle]}
                    onChange={(v) => r.changer("calendrier", { ...c, [cle]: v })}
                    borne={BORNES[cle]}
                    unite={unite}
                  />
                </Ligne>
              ))}
            </>
          )}
        </Lu>
      </Carte>
    </>
  );
}

const JOURS = BORNES.confirmDays.max;

/** Les trois étapes placées sur les quatre semaines d'avant la session. Doublée par les lignes du dessous. */
function Frise({ calendrier }: { calendrier: Calendrier }) {
  const jour = (n: number) => Math.min(JOURS, Math.max(0, Number.isFinite(n) ? n : 0));
  const gauche = (n: number) => `${100 - (jour(n) / JOURS) * 100}%`;
  const { confirmDays, remindDays, releaseDays } = calendrier;
  const etapes = [
    { nom: "Demande", n: confirmDays, place: "right-0 translate-x-2 top-5" },
    { nom: "Rappel", n: remindDays, place: "-translate-x-1/2 -top-6" },
    { nom: "Libéré", n: releaseDays, place: "left-0 -translate-x-2 top-5" },
  ];
  return (
    <div aria-hidden className="hairline border-t px-5 pb-4 pt-4">
      <div className="relative mx-2 h-[92px]">
        <span className="absolute inset-x-0 top-[34px] h-2 overflow-hidden rounded-full bg-cream-deep">
          <span
            className="absolute inset-y-0 bg-terra"
            style={{
              left: gauche(confirmDays),
              width: `${(Math.max(0, jour(confirmDays) - jour(releaseDays)) / JOURS) * 100}%`,
            }}
          />
        </span>
        {etapes.map(({ nom, n, place }) => (
          <span key={nom} className="absolute top-[30px]" style={{ left: gauche(n) }}>
            <span className="absolute h-4 w-4 -translate-x-1/2 rounded-full bg-white shadow-[inset_0_0_0_4px_var(--color-navy)]" />
            <span className={`absolute whitespace-nowrap text-xs font-semibold tabular-nums text-navy ${place}`}>
              {nom} {Number.isFinite(n) ? `J-${n}` : ""}
            </span>
          </span>
        ))}
        <span className="absolute bottom-0 left-0 text-xs text-ink-soft">4 semaines avant</span>
        <span className="absolute bottom-0 right-0 text-xs text-ink-soft">Jour de la session</span>
      </div>
    </div>
  );
}
