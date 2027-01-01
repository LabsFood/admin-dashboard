"use client";

import { useState } from "react";
import Link from "next/link";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import InfoPopover from "@/components/ui/InfoPopover";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import {
  seriesHours,
  seriesRhythm,
  useClientSeries,
  useManageSeries,
  type BookingSeries,
  type SeriesDate,
} from "@/lib/api/series";
import { Carte, Lignes, Pages, Vide, usePages } from "./Carte";

const TITRE = "Sessions régulières";
const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const jour = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Date(iso)
    .toLocaleDateString("fr-FR", { timeZone: "Europe/Paris", ...options })
    .replace(/\b1 (?=\p{L})/u, "1er ");
/** `AAAA-MM-JJ`, à Paris. L'API refuse une pause de plus de 183 jours. */
const dansJours = (n: number) =>
  new Date(Date.now() + n * 86_400_000).toLocaleDateString("fr-CA", { timeZone: "Europe/Paris" });
const court = (iso: string) => jour(iso, { day: "numeric", month: "long" });

function etat(d: SeriesDate, chef: string): { label: string; tone: BadgeTone } {
  switch (d.state) {
    case "to_confirm":
      return { label: `À confirmer avant le ${court(d.confirmBy!)}`, tone: "warning" };
    case "held":
      return { label: "Gardée", tone: "neutral" };
    case "unavailable":
      return { label: `${chef} indisponible`, tone: "neutral" };
    case "skipped":
      return { label: "Passée par le client", tone: "neutral" };
    case "awaiting_card":
      return { label: "Carte à enregistrer", tone: "warning" };
    case "awaiting_chef":
      return { label: "À accepter par le batch cooker", tone: "warning" };
    default:
      return { label: "Confirmée", tone: "info" };
  }
}

/** Le rythme du client, ses dates, et ce que l'équipe fait à sa demande (27/12). */
export default function SessionsRegulieres({ userId, archived }: { userId: string; archived: boolean }) {
  const series = useClientSeries(userId);
  if (series.isError) {
    return (
      <Carte titre={TITRE}>
        <Vide>{adminErrorMessage(series.error)}</Vide>
      </Carte>
    );
  }
  // La plupart des clients n'en ont pas : rien à montrer, pas même en attendant.
  return series.data?.data.map((s) => <UneSerie key={s.id} serie={s} archived={archived} />) ?? null;
}

function UneSerie({ serie: s, archived }: { serie: BookingSeries; archived: boolean }) {
  const toast = useToast();
  const gerer = useManageSeries();
  const [geste, setGeste] = useState<"pause" | "stop" | null>(null);
  const [reprise, setReprise] = useState("");
  const { visibles, pages } = usePages(s.dates);
  const gardees = s.dates.filter((d) => d.state === "held" || d.state === "to_confirm");
  const [bornes] = useState(() => ({ min: dansJours(1), max: dansJours(183) }));

  const appliquer = (action: "pause" | "resume" | "stop") =>
    gerer.mutate(
      { id: s.id, action, until: action === "pause" ? reprise : undefined },
      {
        onSuccess: () => {
          setGeste(null);
          toast.success(
            action === "pause"
              ? "Sessions en pause"
              : action === "resume"
                ? "Sessions reprises"
                : "Sessions régulières arrêtées",
          );
        },
        onError: (e) =>
          action === "resume" && toast.error("Reprise impossible", adminErrorMessage(e)),
      },
    );
  const fermer = () => {
    gerer.reset();
    setGeste(null);
  };
  const erreur = gerer.error ? adminErrorMessage(gerer.error) : null;

  return (
    <Carte
      titre={TITRE}
      action={
        <InfoPopover label="Que montre cette carte ?">
          Les créneaux gardés n’engagent pas le client tant qu’il ne les confirme pas.
        </InfoPopover>
      }
    >
      <p className="mt-2 text-sm font-semibold text-navy">
        {maj(seriesRhythm(s))}, {seriesHours(s)}, avec {s.chef.displayName}
      </p>
      <p className="text-[13px] text-ink-mid">
        Depuis le {jour(s.startsOn, { day: "numeric", month: "long", year: "numeric" })}.{" "}
        {s.pausedUntil
          ? `En pause jusqu’au ${court(s.pausedUntil)}.`
          : gardees.length > 0 && `Créneaux gardés jusqu’au ${court(gardees[gardees.length - 1].startsAt)}.`}
      </p>
      {s.dates.length > 0 && (
        <Lignes>
          {visibles.map((d) => {
            const { label, tone } = etat(d, s.chef.displayName);
            const titre = maj(jour(d.startsAt, { weekday: "long", day: "numeric", month: "long" }));
            return (
              <li key={d.id} className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2 text-[13px]">
                {d.booking ? (
                  <Link
                    href={`/reservations/${d.booking.id}`}
                    className="font-semibold text-navy underline-offset-2 hover:text-terra-ink hover:underline"
                  >
                    {titre}
                  </Link>
                ) : (
                  <span className="font-semibold text-navy">{titre}</span>
                )}
                <Badge tone={tone} dot>
                  {label}
                </Badge>
              </li>
            );
          })}
        </Lignes>
      )}
      <Pages {...pages} nom="sessions régulières" />
      {!archived && (
        <div className="mt-3 flex flex-wrap gap-2">
          {s.pausedUntil ? (
            <button
              type="button"
              disabled={gerer.isPending}
              onClick={() => appliquer("resume")}
              className="btn btn-outline btn-sm"
            >
              Reprendre maintenant
            </button>
          ) : (
            <button type="button" onClick={() => setGeste("pause")} className="btn btn-outline btn-sm">
              Mettre en pause
            </button>
          )}
          <button type="button" onClick={() => setGeste("stop")} className="btn btn-outline btn-sm !text-danger">
            Arrêter à sa demande
          </button>
        </div>
      )}

      <ConfirmDialog
        open={geste === "pause"}
        onClose={fermer}
        onConfirm={() => appliquer("pause")}
        title="Mettre ses sessions en pause"
        lead="Aucun créneau n’est gardé pendant la pause. Les sessions déjà confirmées sont maintenues."
        confirmLabel="Mettre en pause"
        confirmDisabled={!reprise}
        pending={gerer.isPending}
        error={erreur}
      >
        <label className="mt-3 block">
          <span className="field-label">
            Reprendre à partir du <span className="text-danger">*</span>
          </span>
          <input
            type="date"
            required
            min={bornes.min}
            max={bornes.max}
            value={reprise}
            onChange={(e) => setReprise(e.target.value)}
            className="input-base"
          />
        </label>
      </ConfirmDialog>
      <ConfirmDialog
        open={geste === "stop"}
        onClose={fermer}
        onConfirm={() => appliquer("stop")}
        title="Arrêter ses sessions régulières ?"
        points={[
          "Les créneaux gardés sont libérés tout de suite, sans frais.",
          "Les sessions déjà confirmées sont maintenues ; elles s’annulent à part.",
          "Le client et le batch cooker sont prévenus.",
        ]}
        confirmLabel="Arrêter les sessions régulières"
        tone="danger"
        pending={gerer.isPending}
        error={erreur}
      />
    </Carte>
  );
}
