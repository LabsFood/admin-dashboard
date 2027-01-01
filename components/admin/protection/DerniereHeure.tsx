import InfoPopover from "@/components/ui/InfoPopover";
import type { Protection, WatchKind } from "@/lib/api/protection";
import { cn } from "@/lib/utils";

const TUILES: { cle: WatchKind; label: string }[] = [
  { cle: "refused", label: "Demandes refusées" },
  { cle: "signUps", label: "Inscriptions" },
  { cle: "applications", label: "Candidatures" },
  { cle: "contacts", label: "Messages de contact" },
];

export default function DerniereHeure({ lastHour }: { lastHour: Protection["lastHour"] }) {
  return (
    <section>
      <h2 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-navy">
        Depuis une heure
        <InfoPopover label="Que montrent ces chiffres ?">
          L’activité du site sur une heure. Au-delà du niveau indiqué, l’équipe reçoit un
          e-mail.
        </InfoPopover>
      </h2>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {TUILES.map(({ cle, label }) => {
          const valeur = lastHour.counts[cle];
          const niveau = lastHour.thresholds[cle];
          const depasse = valeur >= niveau;
          return (
            <div key={cle} className="card p-5">
              <p
                className={cn(
                  "font-display text-3xl font-bold tabular-nums",
                  depasse ? "text-danger" : "text-navy",
                )}
              >
                {valeur.toLocaleString("fr-FR")}
              </p>
              <p className="mt-1 flex min-h-5 items-center gap-1 text-xs font-semibold text-ink-mid">
                {label}
                {cle === "refused" && (
                  <InfoPopover label="Qu’est-ce qu’une demande refusée ?">
                    Quelqu’un a demandé une page qui n’existe pas ou qui lui est interdite. Le
                    compteur repart de zéro à chaque heure pile.
                  </InfoPopover>
                )}
              </p>
              <p
                className={cn(
                  "mt-0.5 text-xs tabular-nums",
                  depasse ? "font-semibold text-danger" : "text-ink-soft",
                )}
              >
                {depasse
                  ? `Niveau d’alerte dépassé (${niveau})`
                  : `E-mail à l’équipe dès ${niveau}`}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
