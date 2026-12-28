export const dateCourte = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" }) : "—";

export const dateHeure = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleString("fr-FR", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Europe/Paris",
      })
    : "—";

/** `2026-12` → « décembre 2026 ». */
export const nomDuMois = (mois: string) =>
  new Date(`${mois}-01T00:00:00Z`).toLocaleDateString("fr-FR", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  });

/** 5 déc. 2026, à l'heure de Paris. */
export const dateMoyenne = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", {
    timeZone: "Europe/Paris",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
