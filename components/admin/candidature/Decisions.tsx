"use client";

import { useState } from "react";
import posthog from "posthog-js";
import { AlertTriangle, Check, Eye, Loader2 } from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ReasonDialog from "@/components/ui/ReasonDialog";
import { cn } from "@/lib/utils";
import {
  useApproveApplication,
  useRejectApplication,
  useRequestChanges,
  useSetChefVerification,
  verificationMessage,
} from "@/lib/api/admin";
import type { ChefApplicationDocument } from "@/lib/api/types";

/* ─────────────────────────────────────────────────────────────────────────────
   Les décisions sur un dossier, dans l'en-tête (06/12, N° 3b).

   « Valider la candidature » ouvre une fenêtre qui pose la vraie question :
   vérifié hors ligne, ou vérifié et en ligne tout de suite. `canApprove` vient
   de l'API : elle sait si les pièces obligatoires sont validées, et refusera
   l'approbation sinon.
   ───────────────────────────────────────────────────────────────────────────── */

export function DecisionsEnTete({
  appId,
  canApprove,
  documents,
}: {
  appId: string;
  canApprove: boolean;
  documents: ChefApplicationDocument[];
}) {
  const approve = useApproveApplication(appId);
  const reject = useRejectApplication(appId);
  const changes = useRequestChanges(appId);

  const [approving, setApproving] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [asking, setAsking] = useState(false);
  const [wanted, setWanted] = useState<string[]>([]);
  const [publishNow, setPublishNow] = useState(false);

  const toggle = (t: string) =>
    setWanted((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  return (
    <>
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="btn btn-sm text-ink-mid hover:bg-cream-soft hover:text-navy"
        >
          Demander des compléments
        </button>
        <button
          type="button"
          onClick={() => setRejecting(true)}
          className="btn btn-outline text-terra-ink"
        >
          Refuser
        </button>
        <button
          type="button"
          disabled={!canApprove}
          title={canApprove ? undefined : "Les pièces obligatoires ne sont pas toutes validées."}
          onClick={() => setApproving(true)}
          className="btn btn-primary"
        >
          <Check className="h-4 w-4" /> Valider la candidature
        </button>
      </div>

      <ConfirmDialog
        open={approving}
        onClose={() => setApproving(false)}
        onConfirm={() =>
          approve.mutate(
            { isActive: publishNow },
            {
              onSuccess: () => {
                posthog.capture("chef_application_approved", {
                  published_immediately: publishNow,
                });
                setApproving(false);
              },
            },
          )
        }
        pending={approve.isPending}
        error={
          approve.isError
            ? "L’approbation a été refusée : les pièces obligatoires doivent être validées."
            : null
        }
        title="Valider la candidature"
        lead="Le batch cooker est vérifié. Choisissez s’il devient réservable tout de suite."
        confirmLabel="Valider la candidature"
      >
        <fieldset className="mt-4 grid gap-2">
          <legend className="sr-only">Après validation</legend>
          {(
            [
              {
                v: false,
                t: "Vérifié, hors ligne",
                d: "Vous relisez sa vitrine, puis vous la mettez en ligne depuis ce dossier.",
              },
              {
                v: true,
                t: "Vérifié et en ligne",
                d: "Il devient réservable tout de suite par les clients.",
              },
            ] as const
          ).map(({ v, t, d }) => (
            <label
              key={String(v)}
              className={cn(
                "flex cursor-pointer items-start gap-2.5 rounded-md border px-3 py-2.5 transition-colors",
                publishNow === v
                  ? "border-navy bg-cream-soft"
                  : "border-[rgba(0,35,75,0.12)] hover:border-navy/40",
              )}
            >
              <input
                type="radio"
                name="publish-now"
                checked={publishNow === v}
                onChange={() => setPublishNow(v)}
                className="mt-0.5"
              />
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold text-navy">{t}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">{d}</span>
              </span>
            </label>
          ))}
        </fieldset>
      </ConfirmDialog>

      <ReasonDialog
        open={asking}
        onClose={() => setAsking(false)}
        title="Demander des compléments"
        lead="Le candidat reçoit ce message par email, mot pour mot, avec un lien vers son dossier."
        placeholder="Votre attestation RC Pro s'arrête au 31/12/2026. Pouvez-vous envoyer celle de l'année en cours ?"
        confirmLabel="Envoyer la demande"
        maxLength={1000}
        pending={changes.isPending}
        error={
          changes.isError
            ? "La demande n'est pas partie."
            : wanted.length === 0
              ? "Choisissez au moins une pièce à redemander."
              : null
        }
        onConfirm={(message) => {
          if (wanted.length === 0) return;
          changes.mutate(
            { message, documentTypes: wanted },
            {
              onSuccess: () => {
                posthog.capture("chef_application_changes_requested", {
                  document_count: wanted.length,
                });
                setAsking(false);
                setWanted([]);
              },
            },
          );
        }}
      >
        <div className="mt-4">
          <p className="field-label">Pièces à redemander</p>
          <ul className="flex flex-wrap gap-1.5">
            {documents.map((d) => {
              const on = wanted.includes(d.type);
              return (
                <li key={d.type}>
                  <button
                    type="button"
                    onClick={() => toggle(d.type)}
                    aria-pressed={on}
                    className={cn(
                      "rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors",
                      on
                        ? "border-navy bg-navy text-white"
                        : "border-[rgba(0,35,75,0.18)] text-ink-mid hover:bg-cream-soft",
                    )}
                  >
                    {d.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </ReasonDialog>

      <ReasonDialog
        open={rejecting}
        onClose={() => setRejecting(false)}
        title="Refuser la candidature"
        lead="Le candidat lit ce motif tel quel. Son compte reste ouvert, en lecture seule, et il pourra recandidater."
        placeholder="Votre zone d'intervention n'est pas encore couverte par Lab's Food."
        confirmLabel="Refuser la candidature"
        pending={reject.isPending}
        error={reject.isError ? "Le refus n'a pas été enregistré." : null}
        onConfirm={(reason) =>
          reject.mutate(
            { reason },
            {
              onSuccess: () => {
                posthog.capture("chef_application_rejected");
                setRejecting(false);
              },
            },
          )
        }
      />
    </>
  );
}

/**
 * Le second geste, une fois la candidature approuvée.
 *
 * Approuver vérifie le batch cooker ; ça ne le rend pas réservable. L'API
 * sépare les deux exprès — on relit la vitrine, puis on l'expose.
 */
export function VitrineCandidature({
  chefProfileId,
  approuve,
}: {
  chefProfileId: string;
  approuve: boolean;
}) {
  const verif = useSetChefVerification(chefProfileId);
  const [dernier, setDernier] = useState<"online" | "offline" | null>(null);

  if (!approuve) {
    return (
      <p className="rounded-lg bg-cream-soft px-4 py-3 text-xs leading-relaxed text-ink-mid">
        Cette candidature a été refusée. Pour revenir en arrière, le candidat doit
        candidater à nouveau.
      </p>
    );
  }

  const agir = (isActive: boolean) =>
    verif.mutate(
      { isActive },
      {
        onSuccess: () => {
          posthog.capture("chef_profile_visibility_changed", {
            visibility: isActive ? "online" : "offline",
          });
          setDernier(isActive ? "online" : "offline");
        },
      },
    );

  return (
    <div className="space-y-3">
      <div>
        <p className="font-display text-[17px] font-bold text-navy">Vitrine publique</p>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
          Approuver vérifie le batch cooker. Tant que sa vitrine n&apos;est pas mise en
          ligne, aucun client ne le voit ni ne peut le réserver.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => agir(true)}
          disabled={verif.isPending}
          className="btn btn-primary btn-sm flex-1 justify-center"
        >
          {verif.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Eye className="h-3.5 w-3.5" />
          )}
          Mettre en ligne
        </button>
        <button
          type="button"
          onClick={() => agir(false)}
          disabled={verif.isPending}
          className="btn btn-outline btn-sm flex-1 justify-center"
        >
          Retirer
        </button>
      </div>

      {dernier && !verif.isPending && (
        <p className="flex items-start gap-1.5 text-[12px] leading-relaxed text-success">
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {dernier === "online"
            ? "Vitrine en ligne : les clients peuvent le réserver."
            : "Vitrine retirée : il n'apparaît plus aux clients."}
        </p>
      )}

      {verif.isError && (
        <p role="alert" className="flex items-start gap-1.5 text-[12px] leading-relaxed text-danger">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {verificationMessage(verif.error)}
        </p>
      )}

      <p className="text-xs leading-relaxed text-ink-soft">
        L&apos;état actuel ne s&apos;affiche pas ici. Ces deux boutons sont sans danger à
        répéter.
      </p>
    </div>
  );
}
