"use client";

import { useState } from "react";
import { Ban, Loader2 } from "lucide-react";
import ReasonDialog from "@/components/ui/ReasonDialog";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import { useBlockAccount, useUnblockAccount } from "@/lib/api/protection";
import { jourCourt } from "./dates";

export const titreBlocage = (bloqueLe: string | null | undefined) =>
  bloqueLe ? "Compte bloqué" : "Bloquer ce compte";

/** Le contenu du bloc « Bloquer ce compte », sur la fiche client et la fiche batch cooker. */
export default function BlocageCompte({
  userId,
  nom,
  bloqueLe,
  motif,
  batchCooker = false,
}: {
  /** L'identifiant du **compte**, pas celui de la page. */
  userId: string;
  nom: string;
  bloqueLe?: string | null;
  motif?: string | null;
  batchCooker?: boolean;
}) {
  const toast = useToast();
  const bloquer = useBlockAccount();
  const debloquer = useUnblockAccount();
  const [ouvert, setOuvert] = useState(false);

  if (bloqueLe) {
    return (
      <>
        <p className="mb-3 mt-1 max-w-prose text-xs leading-relaxed text-ink-mid">
          Bloqué {jourCourt(bloqueLe)}.{motif && ` Motif : ${motif}`}
        </p>
        <button
          type="button"
          onClick={() =>
            debloquer.mutate(userId, {
              onSuccess: () =>
                toast.success(
                  `Compte de ${nom} débloqué`,
                  batchCooker
                    ? "Sa vitrine reste hors ligne tant que vous ne la remettez pas en ligne."
                    : undefined,
                ),
              onError: (e) => toast.error("Le compte reste bloqué", adminErrorMessage(e)),
            })
          }
          disabled={debloquer.isPending}
          className="btn btn-sm btn-outline min-h-10"
        >
          {debloquer.isPending && <Loader2 className="h-3 w-3 animate-spin" aria-hidden />}
          Débloquer
        </button>
      </>
    );
  }

  return (
    <>
      <p className="mb-3 mt-1 max-w-prose text-xs leading-relaxed text-ink-mid">
        La personne ne peut plus rien faire sur le site. Rien n’est supprimé et vous pouvez la
        débloquer.
      </p>
      <button
        type="button"
        onClick={() => {
          bloquer.reset();
          setOuvert(true);
        }}
        className="btn btn-sm btn-outline min-h-10"
      >
        <Ban className="h-3 w-3" aria-hidden /> Bloquer ce compte
      </button>
      {ouvert && (
        <ReasonDialog
          open
          onClose={() => setOuvert(false)}
          title={`Bloquer le compte de ${nom} ?`}
          lead="Son espace se ferme dans les 30 secondes. Rien n’est supprimé et vous pouvez le débloquer."
          placeholder="Ce qui vous fait bloquer ce compte"
          confirmLabel="Bloquer le compte"
          minLength={5}
          lecteur="Motif lu par l’équipe seulement"
          tone="danger"
          pending={bloquer.isPending}
          error={bloquer.isError ? adminErrorMessage(bloquer.error) : null}
          onConfirm={(reason) =>
            bloquer.mutate(
              { userId, reason },
              {
                onSuccess: ({ upcomingBookings: n }) => {
                  setOuvert(false);
                  toast.success(
                    `Compte de ${nom} bloqué`,
                    n > 0
                      ? `${n} session${n > 1 ? "s" : ""} à venir : décidez-en dans Réservations.`
                      : "Aucune session à venir.",
                  );
                },
              },
            )
          }
        >
          <ul className="mt-3 space-y-2">
            {[
              "Ses sessions à venir ne sont pas annulées : à vous de décider.",
              ...(batchCooker ? ["Sa vitrine passe hors ligne."] : []),
            ].map((point) => (
              <li key={point} className="flex gap-2.5 text-[13px] leading-relaxed text-ink-mid">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-danger" aria-hidden />
                {point}
              </li>
            ))}
          </ul>
        </ReasonDialog>
      )}
    </>
  );
}
