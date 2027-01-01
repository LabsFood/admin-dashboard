import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formate un montant en euros : 220 → "220 €" */
export function euros(n: number): string {
  return `${n.toLocaleString("fr-FR")} €`;
}

/** Date longue : "2026-05-03" → "dimanche 3 mai 2026" */
export function formatDateLong(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Paris",
  });
}

/** Date courte : "2026-05-03" → "3 mai 2026" */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Paris",
  });
}

/** Date compacte : "2026-05-03" → "03/05/26" */
export function formatDateShort(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    timeZone: "Europe/Paris",
  });
}

/** Heure : ISO → "14:08" */
export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Paris",
  });
}

/** Temps relatif court : "il y a 3 h", "il y a 2 j" */
export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.round(diff / 60000);
  if (min < 1) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.round(h / 24);
  if (d < 30) return `il y a ${d} j`;
  const mo = Math.round(d / 30);
  return `il y a ${mo} mois`;
}

/** Initiales d'un nom complet : "Sophie Marchand" → "SM" */
/**
 * L'adresse à montrer, ou `null`. Les comptes archivés ou créés sans adresse portent
 * une adresse technique en `.invalid` (« archived-<id>@deleted.invalid ») : elle ne
 * s'affiche jamais.
 */
export function shownEmail(email: string | null | undefined): string | null {
  if (!email || email.endsWith(".invalid")) return null;
  return email;
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
