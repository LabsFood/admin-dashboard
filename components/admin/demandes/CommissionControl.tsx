"use client";

import { useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import InfoPopover from "@/components/ui/InfoPopover";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import { MAX_COMMISSION_BPS, useCommission, useSetCommission } from "@/lib/api/quotes";

/**
 * Le taux de commission, en une ligne à droite de l'en-tête : on le règle
 * rarement, il n'a pas à prendre la place d'une carte. L'explication reste à un
 * clic, dans la bulle.
 */
export default function CommissionControl() {
  const toast = useToast();
  const commission = useCommission();
  const save = useSetCommission();
  const [editing, setEditing] = useState(false);
  const [percent, setPercent] = useState("");

  const bps = Math.round(Number(percent.replace(",", ".")) * 100);
  const valide =
    percent.trim() !== "" && Number.isFinite(bps) && bps >= 0 && bps <= MAX_COMMISSION_BPS;
  const actuel = commission.isError
    ? "indisponible"
    : commission.data
      ? `${(commission.data.commissionBps / 100).toLocaleString("fr-FR")} %`
      : "…";

  return (
    <div className="flex min-h-[52px] items-center gap-3 rounded-[10px] bg-paper py-2 pl-4 pr-2">
      <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">
        Commission
        <InfoPopover label="Comment s'applique la commission ?">
          Prise sur le prix client. Un nouveau taux vaut pour les prochaines offres :
          celles déjà envoyées gardent le leur.
        </InfoPopover>
      </span>

      {editing ? (
        <form
          className="flex items-center gap-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!valide) return;
            save.mutate(bps, {
              onSuccess: () => {
                setEditing(false);
                toast.success("Commission mise à jour", "Elle s'applique aux prochaines offres.");
              },
              onError: (error) => toast.error("Commission inchangée", adminErrorMessage(error)),
            });
          }}
        >
          <input
            type="number"
            min={0}
            max={MAX_COMMISSION_BPS / 100}
            step="0.5"
            value={percent}
            onChange={(e) => setPercent(e.target.value)}
            aria-label="Taux de commission en pourcentage"
            aria-invalid={(percent.trim() !== "" && !valide) || undefined}
            className="input-base w-20 py-1.5 font-mono tabular-nums"
            autoFocus
          />
          <span className="text-sm text-ink-mid">%</span>
          <button
            type="submit"
            disabled={!valide || save.isPending}
            className="btn btn-primary btn-sm min-h-9"
          >
            {save.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <Check className="h-3.5 w-3.5" aria-hidden />
            )}
            Enregistrer
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="btn btn-ghost btn-sm h-9 w-9 px-0"
            aria-label="Annuler"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </form>
      ) : (
        <>
          <span className="font-mono text-[15px] font-medium tabular-nums text-navy">{actuel}</span>
          <button
            type="button"
            onClick={() => {
              setPercent(commission.data ? String(commission.data.commissionBps / 100) : "");
              setEditing(true);
            }}
            disabled={!commission.data}
            className="btn btn-outline btn-sm min-h-9"
          >
            Modifier
          </button>
        </>
      )}
    </div>
  );
}
