"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiFetch } from "./client";

/* ─────────────────────────────────────────────────────────────────────────────
   Les sessions régulières (MajorD, 27/12) : un client garde le même créneau
   toutes les 1, 2 ou 4 semaines. Une date gardée n'engage personne ; confirmée
   par le client, elle devient une réservation comme les autres.
   ───────────────────────────────────────────────────────────────────────────── */

export type SeriesDateState =
  | "held"
  | "to_confirm"
  | "unavailable"
  | "skipped"
  | "awaiting_card"
  | "awaiting_chef"
  | "confirmed";

export interface SeriesDate {
  id: string;
  startsAt: string;
  endsAt: string;
  state: SeriesDateState;
  confirmFrom: string | null;
  confirmBy: string | null;
  booking: { id: string; reference: string | null } | null;
}

export interface BookingSeries {
  id: string;
  everyWeeks: number;
  /** `0` : lundi. */
  weekday: number;
  /** Minutes depuis minuit, heure de Paris. */
  startMinute: number;
  durationMinutes: number;
  /** `AAAA-MM-JJ`, le jour de la première session. */
  startsOn: string;
  /** `AAAA-MM-JJ`, ou `null` quand la série tourne. */
  pausedUntil: string | null;
  chef: { id: string; displayName: string };
  serviceOffer: { id: string; name: string };
  dates: SeriesDate[];
}

const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

/** « chaque mercredi », « un mercredi sur deux ». */
export const seriesRhythm = (s: { everyWeeks: number; weekday: number }) =>
  s.everyWeeks === 1
    ? `chaque ${JOURS[s.weekday]}`
    : `un ${JOURS[s.weekday]} sur ${s.everyWeeks === 2 ? "deux" : "quatre"}`;

const heure = (minutes: number) => {
  const m = minutes % 60;
  return `${Math.floor(minutes / 60) % 24} h${m ? ` ${String(m).padStart(2, "0")}` : ""}`;
};

/** « 9 h – 12 h ». */
export const seriesHours = (s: { startMinute: number; durationMinutes: number }) =>
  `${heure(s.startMinute)} – ${heure(s.startMinute + s.durationMinutes)}`;

const SERIES = ["admin", "booking-series"] as const;

/** `GET /admin/clients/{id}/booking-series`, `id` étant celui du compte. */
export function useClientSeries(userId: string) {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: [...SERIES, userId],
    queryFn: () => apiFetch<{ data: BookingSeries[] }>(`/admin/clients/${userId}/booking-series`),
  });
}

/** Mettre en pause, reprendre ou arrêter, à la demande du client. */
export function useManageSeries() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action, until }: { id: string; action: "pause" | "resume" | "stop"; until?: string }) =>
      apiFetch<BookingSeries>(`/admin/booking-series/${id}/${action}`, {
        method: "POST",
        ...(until ? { body: { until } } : {}),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: SERIES }),
  });
}

export interface SeriesSetting {
  enabled: boolean;
  horizonWeeks: number;
  confirmDays: number;
  remindDays: number;
  releaseDays: number;
}

const REGLAGE = ["admin", "settings", "booking-series"] as const;

export function useSeriesSetting() {
  const apiFetch = useApiFetch();
  return useQuery({
    queryKey: REGLAGE,
    queryFn: () => apiFetch<SeriesSetting>("/admin/settings/booking-series"),
    staleTime: 5 * 60 * 1000,
  });
}

/** Toutes les valeurs à chaque fois, tracé. */
export function useSetSeriesSetting() {
  const apiFetch = useApiFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: SeriesSetting) =>
      apiFetch<SeriesSetting>("/admin/settings/booking-series", { method: "PUT", body }),
    onSuccess: (s) => qc.setQueryData(REGLAGE, s),
  });
}
