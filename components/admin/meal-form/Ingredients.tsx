"use client";

import { useState } from "react";
import InfoPopover from "@/components/ui/InfoPopover";
import { GripVertical, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAisles } from "@/lib/api/referentials";
import { isIncomplete, useIngredientSearch } from "@/lib/api/catalog";
import {
  LINE_LIMITS,
  MAX_LINES,
  TO_TASTE,
  UNITS,
  emptyLine,
  type LineRow,
} from "@/lib/recipe-fields";
import type { LineIssues } from "./erreurs";

/* ── Ingrédients ───────────────────────────────────────────────────────────── */

export function IngredientRows({
  value,
  onChange,
  messages,
  showMessages,
  issues,
}: {
  value: LineRow[];
  onChange: (v: LineRow[]) => void;
  /** Ce que le formulaire reproche à chaque ligne. */
  messages: (string | null)[];
  /** Les montrer dès maintenant (après un premier essai d'enregistrement). */
  showMessages: boolean;
  issues: LineIssues;
}) {
  const aisles = useAisles();
  const set = (i: number, patch: Partial<LineRow>) =>
    onChange(value.map((row, j) => (j === i ? { ...row, ...patch } : row)));

  return (
    <div>
      <p className="field-label flex items-center gap-1">
        Ingrédients
        <InfoPopover label="Que veulent dire ces champs ?">
          Cherchez l&apos;ingrédient dans la liste commune : c&apos;est ce lien qui calcule les
          allergènes, les régimes, les saisons et le rayon des courses. Une quantité fixe ne change
          pas avec les portions. « Facultatif » : ses allergènes ne sont que conditionnels. « Masqué
          au client » garde la ligne sur la fiche du batch cooker seulement ; elle est cochée
          d&apos;office pour un ingrédient de base (sel, huile). Une ligne « à vérifier » vient
          d&apos;une recette importée : tant qu&apos;elle l&apos;est, la fiche n&apos;est pas Prête.
        </InfoPopover>
      </p>
      {value.length === 0 ? (
        <p className="mb-2 text-[13px] text-ink-soft">
          Aucun ingrédient : pas de liste de courses pour ce plat.
        </p>
      ) : (
        <ul className="mb-2 space-y-2">
          {value.map((row, i) => {
            const message = (showMessages ? messages[i] : null) ?? issues.rows[i] ?? null;
            const duplicate = issues.duplicates.has(i);
            const toTaste = row.unit === TO_TASTE;
            const linked = Boolean(row.catalogIngredientId);
            return (
              <li
                key={i}
                className={cn(
                  "space-y-2 rounded-md border p-2.5",
                  message || duplicate
                    ? "border-danger/50 bg-danger-soft/40"
                    : "border-[rgba(0,35,75,0.08)]",
                )}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <GripVertical className="h-4 w-4 shrink-0 text-ink-soft/50" aria-hidden />
                  <IngredientName row={row} index={i} onChange={(patch) => set(i, patch)} />
                  {toTaste ? (
                    <span className="w-20 shrink-0 text-center text-xs text-ink-soft">
                      sans quantité
                    </span>
                  ) : (
                    <input
                      type="number"
                      step="any"
                      min={0}
                      value={row.qty}
                      onChange={(e) => set(i, { qty: e.target.value })}
                      placeholder="Qté"
                      aria-label={`Quantité de l'ingrédient ${i + 1}`}
                      aria-invalid={(showMessages && Boolean(messages[i])) || undefined}
                      className="input-base w-20 shrink-0"
                    />
                  )}
                  <select
                    value={row.unit}
                    onChange={(e) =>
                      set(i, {
                        unit: e.target.value,
                        qty: e.target.value === TO_TASTE ? "" : row.qty,
                      })
                    }
                    aria-label={`Unité de l'ingrédient ${i + 1}`}
                    className="input-base w-36 shrink-0"
                  >
                    <option value="">Unité</option>
                    {UNITS.map((u) => (
                      <option key={u.code} value={u.code}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onChange(value.filter((_, j) => j !== i))}
                    aria-label={`Retirer l'ingrédient ${i + 1}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-danger-soft hover:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 pl-6 sm:grid-cols-3">
                  <input
                    value={row.precision}
                    maxLength={LINE_LIMITS.precision}
                    onChange={(e) => set(i, { precision: e.target.value })}
                    placeholder="Précision (bio, mûres…)"
                    aria-label={`Précision de l'ingrédient ${i + 1}`}
                    className="input-base py-1.5 text-[13px]"
                  />
                  <input
                    value={row.preparation}
                    maxLength={LINE_LIMITS.preparation}
                    onChange={(e) => set(i, { preparation: e.target.value })}
                    placeholder="Préparation (en dés…)"
                    aria-label={`Préparation de l'ingrédient ${i + 1}`}
                    className="input-base py-1.5 text-[13px]"
                  />
                  <input
                    value={row.group}
                    maxLength={LINE_LIMITS.group}
                    onChange={(e) => set(i, { group: e.target.value })}
                    placeholder="Groupe (Sauce…)"
                    aria-label={`Groupe de l'ingrédient ${i + 1}`}
                    className="input-base py-1.5 text-[13px]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pl-6">
                  <input
                    type="url"
                    value={row.link}
                    onChange={(e) => set(i, { link: e.target.value })}
                    placeholder="Lien (facultatif) : https://…"
                    aria-label={`Lien de l'ingrédient ${i + 1}`}
                    aria-invalid={(Boolean(row.link.trim()) && !/^https?:\/\/\S+$/i.test(row.link.trim())) || undefined}
                    className="input-base min-w-40 flex-1 py-1.5 text-[13px]"
                  />
                  {!linked && (
                    <select
                      value={row.aisle}
                      onChange={(e) => set(i, { aisle: e.target.value })}
                      aria-label={`Rayon de l'ingrédient ${i + 1}`}
                      className="input-base w-44 shrink-0 py-1.5 text-[13px]"
                    >
                      <option value="">Rayon (facultatif)</option>
                      {aisles.data.map((a) => (
                        <option key={a.code} value={a.code}>
                          {a.label}
                        </option>
                      ))}
                    </select>
                  )}
                  <label className="inline-flex items-center gap-1.5 text-xs text-ink-mid">
                    <input
                      type="checkbox"
                      checked={row.optional}
                      onChange={(e) => set(i, { optional: e.target.checked })}
                      className="h-3.5 w-3.5 accent-navy"
                    />
                    Facultatif
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs text-ink-mid">
                    <input
                      type="checkbox"
                      checked={row.fixedQuantity}
                      onChange={(e) => set(i, { fixedQuantity: e.target.checked })}
                      className="h-3.5 w-3.5 accent-navy"
                    />
                    Quantité fixe
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs text-ink-mid">
                    <input
                      type="checkbox"
                      checked={row.hiddenFromClient ?? false}
                      onChange={(e) => set(i, { hiddenFromClient: e.target.checked })}
                      className="h-3.5 w-3.5 accent-navy"
                    />
                    Masqué au client
                  </label>
                  {row.toVerify && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-2.5 py-1 text-xs font-semibold text-[#8A6212]">
                      À vérifier
                      <button
                        type="button"
                        onClick={() => set(i, { toVerify: false })}
                        className="underline underline-offset-2"
                      >
                        C&apos;est vérifié
                      </button>
                    </span>
                  )}
                </div>

                {!linked && row.name.trim() && (
                  <p className="pl-6 text-xs leading-relaxed text-[#8A6212]">
                    Non reliée à la liste commune : ses allergènes, régimes et saisons ne sont pas
                    comptés.
                  </p>
                )}
                {duplicate && (
                  <p role="alert" className="pl-6 text-[12px] leading-relaxed text-danger">
                    Le même ingrédient revient sur une autre ligne, avec le même groupe et la même
                    précision. Précisez l&apos;une des deux ou fusionnez-les.
                  </p>
                )}
                {message && (
                  <p role="alert" className="pl-6 text-[12px] leading-relaxed text-danger">
                    {message}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <button
        type="button"
        onClick={() => onChange([...value, emptyLine()])}
        disabled={value.length >= MAX_LINES}
        className="btn btn-sm btn-outline"
      >
        <Plus className="h-3 w-3" aria-hidden /> Ajouter un ingrédient
      </button>
      {value.length >= MAX_LINES && (
        <p className="mt-1 text-xs text-ink-soft">
          {MAX_LINES} ingrédients au plus par recette.
        </p>
      )}
    </div>
  );
}

/**
 * Le nom d'un ingrédient, avec les suggestions de la liste commune (§4.10).
 * Choisir une suggestion relie la ligne ; retaper le nom la délie. Une recette
 * Lab's Food ne relie jamais l'ingrédient privé d'un batch cooker : on ne
 * propose que les entrées communes et actives.
 */
function IngredientName({
  row,
  index,
  onChange,
}: {
  row: LineRow;
  index: number;
  onChange: (patch: Partial<LineRow>) => void;
}) {
  const [open, setOpen] = useState(false);
  const search = useIngredientSearch(open && !row.catalogIngredientId ? row.name.trim().slice(0, 60) : "");
  const matches = (search.data ?? []).filter(
    // Explicite : une entrée sans ces champs n'est pas sélectionnable. La recherche
    // ne sert pas `chefProfileId` (champ interne) : `private` dit si l'entrée est
    // celle d'un batch cooker.
    (m) => m.private === false && m.status === "active",
  );
  const searched = open && !row.catalogIngredientId && row.name.trim().length >= 2;

  return (
    <div className="relative min-w-32 flex-1">
      <input
        value={row.name}
        maxLength={LINE_LIMITS.name}
        onChange={(e) => {
          onChange({
            name: e.target.value,
            catalogIngredientId: null,
            hiddenFromClient: row.catalogIngredientId ? undefined : row.hiddenFromClient,
            entryAllergens: undefined,
            entryIncomplete: undefined,
          });
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="Poulet fermier"
        aria-label={`Ingrédient ${index + 1}`}
        aria-autocomplete="list"
        className={cn("input-base w-full", row.catalogIngredientId && "pr-14")}
      />
      {row.catalogIngredientId && (
        <span className="chip-teal pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs">
          liste
        </span>
      )}
      {open && matches.length > 0 && (
        <ul
          role="listbox"
          className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-md border border-[rgba(31,42,55,0.1)] bg-white py-1 shadow-lg"
        >
          {matches.map((m) => (
            <li key={m.id} role="option" aria-selected={false}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  // Le rayon vient de l'entrée ; « masqué au client » se préremplit
                  // d'après « de base » (sel, huile) et reste modifiable.
                  onChange({
                    name: m.name,
                    catalogIngredientId: m.id,
                    aisle: "",
                    hiddenFromClient: m.isBasic ?? false,
                    entryAllergens: m.allergensNone ? [] : (m.allergens ?? []),
                    entryIncomplete: isIncomplete(m),
                  });
                  setOpen(false);
                }}
                className="block w-full px-3 py-1.5 text-left text-[13px] text-navy hover:bg-cream-soft"
              >
                {m.name}
                {m.aliases.length > 0 && (
                  <span className="ml-1.5 text-xs text-ink-soft">{m.aliases.join(", ")}</span>
                )}
                {isIncomplete(m) && <span className="chip-danger ml-1.5 text-xs">à compléter</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      {searched && !search.isFetching && search.data && matches.length === 0 && (
        <p role="status" className="absolute z-30 mt-1 w-full rounded-md border border-[rgba(31,42,55,0.1)] bg-white px-3 py-2 text-[12px] text-ink-soft shadow-lg">
          Aucune entrée commune. La ligne reste non reliée : ses allergènes ne seront pas comptés.
        </p>
      )}
    </div>
  );
}
