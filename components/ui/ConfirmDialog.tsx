"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/* ─────────────────────────────────────────────────────────────────────────────
   Demander confirmation, et dire ce qui va se passer.

   `ReasonDialog` sert quand l'API exige un motif écrit. Ici il n'y a rien à
   écrire : il y a un geste dont les conséquences dépassent la console — un
   menu publié devient adoptable par tout le réseau, un menu dépublié disparaît
   des vitrines qui le montraient. Le dialogue n'existe que pour nommer ces
   conséquences avant, pas pour ralentir après.

   `points` (MajorD, 22/12), pour supprimer un compte : pastille d'alerte rouge,
   conséquences en puces courtes, et le focus part sur « Annuler » : Entrée ne supprime jamais rien.

   Fermeture par Échap et par le fond, focus sur l'action, défilement bloqué :
   un dialogue qu'on ne peut pas fermer est le bug qu'on a déjà corrigé une
   fois dans cette console.
   ───────────────────────────────────────────────────────────────────────────── */

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  lead,
  detail,
  points,
  confirmLabel,
  cancelLabel = "Annuler",
  tone = "primary",
  pending = false,
  error = null,
  children,
  size = "md",
  confirmDisabled = false,
  secondaire,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  /** Ce que le geste fait, en une phrase. */
  lead?: string;
  /** Ce qu'il entraîne ailleurs, s'il y a lieu. */
  detail?: string;
  /** Les conséquences d'une suppression, une par puce. */
  points?: string[];
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "primary" | "danger";
  pending?: boolean;
  error?: string | null;
  /** Ce que le geste demande de préciser avant d'être confirmé. */
  children?: ReactNode;
  /** `lg` : un formulaire de plusieurs champs. */
  size?: "md" | "lg";
  /** Tant que ce qui est saisi n'est pas valable. */
  confirmDisabled?: boolean;
  /** Une autre issue que confirmer ou annuler : un bouton entre les deux. */
  secondaire?: ReactNode;
}) {
  const suppression = points !== undefined;
  const action = useRef<HTMLButtonElement>(null);
  const annuler = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    (suppression ? annuler : action).current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending) onClose();
    };
    document.addEventListener("keydown", onKey);

    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, pending, onClose, suppression]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-navy/50 p-4"
      onClick={() => !pending && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-paper p-6 shadow-[0_18px_48px_-18px_rgba(0,35,75,0.35)]",
          size === "lg" ? "max-w-xl" : "max-w-md",
        )}
      >
        {suppression && (
          <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-danger-soft text-danger">
            <AlertTriangle className="h-5 w-5" aria-hidden />
          </span>
        )}
        <h2 className="font-display text-lg font-bold leading-snug text-navy">{title}</h2>
        {lead && <p className="mt-2 text-sm leading-relaxed text-ink-mid">{lead}</p>}
        {points && (
          <ul className="mt-3 space-y-2">
            {points.map((point) => (
              <li
                key={point}
                className="flex gap-2.5 text-[13px] leading-relaxed text-ink-mid"
              >
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-danger"
                  aria-hidden
                />
                {point}
              </li>
            ))}
          </ul>
        )}
        {detail && (
          <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{detail}</p>
        )}

        {children}

        {error && (
          <p
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-md bg-danger-soft p-3 text-[13px] leading-relaxed text-danger"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {error}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            ref={action}
            type="button"
            onClick={onConfirm}
            disabled={pending || confirmDisabled}
            className={cn(
              "btn",
              tone === "danger"
                ? "bg-danger text-white hover:bg-danger/90"
                : "btn-primary",
            )}
          >
            {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {confirmLabel}
          </button>
          {secondaire}
          <button
            ref={annuler}
            type="button"
            onClick={onClose}
            disabled={pending}
            className={cn("btn", suppression ? "btn-outline" : "btn-ghost")}
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
