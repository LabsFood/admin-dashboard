"use client";

import { useState } from "react";
import posthog from "posthog-js";
import { CalendarClock } from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import InfoPopover from "@/components/ui/InfoPopover";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import {
  rescheduleReasonLabel,
  useUpdateBooking,
  type Booking,
  type RescheduleReason,
} from "@/lib/api/bookings";

/* ─────────────────────────────────────────────────────────────────────────────
   Déplacer une prestation au nom de l'équipe (MajorD 17/12, maquette 7) :
   autant de fois que nécessaire, sans délai ni réponse attendue. Le changement
   s'applique tout de suite, les deux parties sont prévenues, une proposition
   en attente est close. Seule une autre prestation du batch cooker à cette
   heure bloque (`CHEF_ALREADY_BOOKED`).
   ───────────────────────────────────────────────────────────────────────────── */

const HEURES = Array.from({ length: 13 }, (_, i) => 8 + i);
const RAISONS = Object.keys(rescheduleReasonLabel) as RescheduleReason[];

const jourLocal = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function DeplacerPrestation({ booking: b }: { booking: Booking }) {
  const toast = useToast();
  const update = useUpdateBooking();
  const [jour, setJour] = useState(() => (b.startsAt ? jourLocal(b.startsAt) : ""));
  const [heure, setHeure] = useState(() =>
    b.startsAt ? String(new Date(b.startsAt).getHours()) : "9",
  );
  const [raison, setRaison] = useState<RescheduleReason>("other");
  const [precision, setPrecision] = useState("");
  /** `passee` : lue au clic, pas au rendu. `null` : rien à confirmer. */
  const [aConfirmer, setAConfirmer] = useState<{ passee: boolean } | null>(null);

  if (b.status !== "pending" && b.status !== "confirmed") return null;

  const duree =
    b.startsAt && b.endsAt
      ? new Date(b.endsAt).getTime() - new Date(b.startsAt).getTime()
      : 3 * 3_600_000;
  const debut = jour ? new Date(`${jour}T${heure.padStart(2, "0")}:00:00`) : null;
  const fin = debut ? new Date(debut.getTime() + duree) : null;
  const inchange = !!debut && !!b.startsAt && debut.getTime() === new Date(b.startsAt).getTime();
  const pret = !!debut && !inchange && (raison !== "other" || precision.trim().length >= 3);

  const deplacer = () => {
    if (!debut) return;
    update.mutate(
      {
        id: b.id,
        patch: {
          startsAt: debut.toISOString(),
          rescheduleReason: raison,
          ...(raison === "other" && { rescheduleReasonNote: precision.trim() }),
        },
      },
      {
        onSuccess: () => {
          posthog.capture("booking_moved_by_admin", { reason: raison });
          setAConfirmer(null);
          toast.success("Prestation déplacée", "Le client et le batch cooker sont prévenus.");
        },
        onError: (e) => {
          setAConfirmer(null);
          toast.error("La prestation n'a pas été déplacée", adminErrorMessage(e));
        },
      },
    );
  };

  return (
    <section className="card p-5">
      <h3 className="flex items-center gap-2 font-display text-base font-bold text-navy">
        <CalendarClock className="h-4 w-4 text-terra" aria-hidden />
        Déplacer la prestation
        <InfoPopover label="Comment l'équipe déplace une prestation ?">
          Sans limite de nombre ni de délai. Le changement s’applique tout de suite, sans attendre
          de réponse ; le client et le batch cooker sont prévenus. Une proposition en attente est
          close.
        </InfoPopover>
      </h3>
      <div className="mt-3 grid grid-cols-[1.3fr_1fr] gap-2.5">
        <label className="text-[12px] font-semibold text-ink-soft">
          Jour
          <input
            type="date"
            value={jour}
            onChange={(e) => setJour(e.target.value)}
            className="input-base mt-1"
          />
        </label>
        <label className="text-[12px] font-semibold text-ink-soft">
          Heure de début
          <select
            value={heure}
            onChange={(e) => setHeure(e.target.value)}
            className="input-base mt-1"
          >
            {HEURES.map((h) => (
              <option key={h} value={h}>
                {h} h
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="mt-2.5 block text-[12px] font-semibold text-ink-soft">
        Motif
        <select
          value={raison}
          onChange={(e) => setRaison(e.target.value as RescheduleReason)}
          className="input-base mt-1"
        >
          {RAISONS.map((r) => (
            <option key={r} value={r}>
              {r === "other" ? "Autre (précisez)" : rescheduleReasonLabel[r]}
            </option>
          ))}
        </select>
      </label>
      {raison === "other" && (
        <input
          value={precision}
          onChange={(e) => setPrecision(e.target.value)}
          maxLength={300}
          placeholder="Ex. : four en panne"
          className="input-base mt-2"
        />
      )}
      {debut && fin && (
        <p className="mt-2.5 text-[12.5px] leading-relaxed text-ink-mid">
          Séance de {Math.round(duree / 3_600_000)} h :{" "}
          {debut.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })},{" "}
          {debut.getHours()} h – {fin.getHours()} h. Seule une autre prestation du batch cooker à
          cette heure bloque.
        </p>
      )}
      <button
        type="button"
        onClick={() => debut && setAConfirmer({ passee: debut.getTime() <= Date.now() })}
        disabled={!pret || update.isPending}
        className="btn btn-primary btn-sm mt-3 disabled:opacity-55"
      >
        Déplacer
      </button>
      {debut && aConfirmer && (
        <ConfirmDialog
          open
          onClose={() => setAConfirmer(null)}
          onConfirm={deplacer}
          pending={update.isPending}
          tone={aConfirmer.passee ? "danger" : "primary"}
          title={aConfirmer.passee ? "Cette date est déjà passée" : "Déplacer cette prestation ?"}
          lead={`Nouvelle date : ${debut.toLocaleDateString("fr-FR", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })} à ${debut.getHours()} h.`}
          detail={
            aConfirmer.passee
              ? "Ne continuez que pour corriger la date d'une prestation qui a déjà eu lieu. Le client et le batch cooker seront prévenus."
              : "Le changement s'applique tout de suite. Le client et le batch cooker seront prévenus."
          }
          confirmLabel={aConfirmer.passee ? "Déplacer quand même" : "Déplacer maintenant"}
        />
      )}
    </section>
  );
}
