"use client";

import { useState } from "react";
import { Loader2, ShieldAlert } from "lucide-react";
import Badge from "@/components/ui/Badge";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import { useSetAttackMode, type Protection } from "@/lib/api/protection";
import { momentComplet } from "./dates";

const EFFETS = [
  ["Candidatures", "Mises en attente, sans compte ni e-mail."],
  ["Messages de contact", "Reçus dans la console, sans e-mail à l’équipe."],
  ["Artemis", "En pause pour les comptes de moins de 7 jours."],
  ["Comptes de moins de 7 jours", "Cinq fois moins de demandes par minute."],
] as const;

export default function ModeAttaque({ mode }: { mode: Protection["attackMode"] }) {
  const toast = useToast();
  const changer = useSetAttackMode();
  const [confirme, setConfirme] = useState(false);

  const passer = (actif: boolean, succes: string, detail?: string) =>
    changer.mutate(actif, {
      onSuccess: () => {
        setConfirme(false);
        toast.success(succes, detail);
      },
      onError: (e) => {
        setConfirme(false);
        toast.error("Rien n’a changé", adminErrorMessage(e));
      },
    });

  return (
    <section className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 max-w-prose flex-1 basis-72">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-base font-bold text-navy">Mode attaque</h2>
            <Badge tone={mode.active ? "danger" : "neutral"} dot>
              {mode.active ? "Activé" : "Désactivé"}
            </Badge>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-mid">
            {mode.active && mode.since && mode.until
              ? `Activé ${mode.by ? `par ${mode.by} ` : ""}${momentComplet(mode.since)}. Il s’arrête seul ${momentComplet(mode.until)}.`
              : "À activer quand des robots s’en prennent au site. Vos clients actuels ne voient aucune différence. Il s’arrête seul au bout de 24 heures."}
          </p>
        </div>
        {mode.active ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => passer(true, "Mode attaque prolongé de 24 heures")}
              disabled={changer.isPending}
              className="btn btn-outline min-h-10"
            >
              Prolonger de 24 heures
            </button>
            <button
              type="button"
              onClick={() =>
                passer(false, "Mode attaque désactivé", "Pensez aux candidatures en attente.")
              }
              disabled={changer.isPending}
              className="btn btn-primary min-h-10"
            >
              {changer.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              Désactiver
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirme(true)}
            disabled={changer.isPending}
            className="btn btn-primary min-h-10"
          >
            <ShieldAlert className="h-4 w-4" aria-hidden /> Activer
          </button>
        )}
      </div>

      <dl className="mt-5 grid grid-cols-1 gap-x-5 gap-y-4 border-t border-[rgba(0,35,75,0.07)] pt-4 sm:grid-cols-2 xl:grid-cols-4">
        {EFFETS.map(([quoi, effet]) => (
          <div key={quoi}>
            <dt className="text-[13px] font-semibold text-navy">{quoi}</dt>
            <dd className="mt-0.5 text-xs leading-relaxed text-ink-mid">{effet}</dd>
          </div>
        ))}
      </dl>

      <ConfirmDialog
        open={confirme}
        onClose={() => setConfirme(false)}
        onConfirm={() => passer(true, "Mode attaque activé", "Il s’applique en 30 secondes.")}
        pending={changer.isPending}
        title="Activer le mode attaque ?"
        lead="Pendant 24 heures, sauf si vous l’arrêtez avant :"
        points={[
          "Les nouvelles candidatures attendent votre accord.",
          "Artemis ne répond plus aux comptes de moins de 7 jours.",
          "Toute l’équipe reçoit un e-mail.",
        ]}
        confirmLabel="Activer"
      />
    </section>
  );
}
