"use client";

import InfoPopover from "@/components/ui/InfoPopover";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useStepTypes } from "@/lib/api/referentials";
import type { StepRow } from "@/lib/recipe-fields";

export function StepRows({
  value,
  onChange,
}: {
  value: StepRow[];
  onChange: (v: StepRow[]) => void;
}) {
  const types = useStepTypes();
  const set = (i: number, patch: Partial<StepRow>) =>
    onChange(value.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const move = (i: number, by: -1 | 1) => {
    const next = [...value];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };

  return (
    <div>
      <p className="field-label flex items-center gap-1">
        Étapes de préparation
        <InfoPopover label="Pourquoi un type par étape ?">
          Préparation, cuisson, refroidissement ou mise en boîte : une étape sans
          type empêche la fiche d&apos;être Prête. La durée est facultative.
        </InfoPopover>
      </p>
      {value.length === 0 ? (
        <p className="mb-2 text-[13px] text-ink-soft">
          Aucune étape écrite pour l&apos;instant.
        </p>
      ) : (
        <ol className="mb-2 space-y-2">
          {value.map((step, i) => (
            <li key={i} className="flex items-start gap-2">
              <span
                aria-hidden
                className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-xs bg-cream-deep tabular-nums text-xs font-semibold text-navy"
              >
                {i + 1}
              </span>
              <div className="min-w-0 flex-1 space-y-2">
                <textarea
                  value={step.text}
                  onChange={(e) => set(i, { text: e.target.value })}
                  rows={2}
                  aria-label={`Étape ${i + 1}`}
                  className="input-base w-full resize-y"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={step.type}
                    onChange={(e) => set(i, { type: e.target.value })}
                    aria-label={`Type de l'étape ${i + 1}`}
                    aria-invalid={(step.text.trim() !== "" && !step.type) || undefined}
                    className="input-base w-44 py-1.5 text-[13px]"
                  >
                    <option value="">Type à choisir</option>
                    {types.data.map((t) => (
                      <option key={t.code} value={t.code}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0}
                    value={step.minutes}
                    onChange={(e) => set(i, { minutes: e.target.value })}
                    placeholder="Durée"
                    aria-label={`Durée de l'étape ${i + 1}, en minutes`}
                    className="input-base w-24 py-1.5 text-[13px]"
                  />
                  <span className="text-xs text-ink-soft">min</span>
                </div>
              </div>
              <div className="mt-1 flex shrink-0 flex-col">
                <button
                  type="button"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  aria-label={`Monter l'étape ${i + 1}`}
                  className="hit flex h-7 w-9 items-center justify-center rounded-md text-ink-soft hover:bg-cream-soft disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === value.length - 1}
                  aria-label={`Descendre l'étape ${i + 1}`}
                  className="hit flex h-7 w-9 items-center justify-center rounded-md text-ink-soft hover:bg-cream-soft disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(value.filter((_, j) => j !== i))}
                  aria-label={`Retirer l'étape ${i + 1}`}
                  className="hit flex h-9 w-9 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-danger-soft hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
      <button
        type="button"
        onClick={() => onChange([...value, { text: "", type: "", minutes: "" }])}
        className="btn btn-sm btn-outline"
      >
        <Plus className="h-3 w-3" aria-hidden /> Ajouter une étape
      </button>
    </div>
  );
}
