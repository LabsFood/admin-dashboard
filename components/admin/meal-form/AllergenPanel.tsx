"use client";

import { Info } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Meal } from "@/lib/api/catalog";
import type { DraftAllergens } from "@/lib/recipe-fields";
import { Field } from "./Champs";

/* ── Allergènes ────────────────────────────────────────────────────────────── */

/**
 * Les allergènes d'un plat Lab's Food (Recettes §6.1) : calculés d'après les
 * lignes reliées à la liste commune, plus ceux que l'admin ajoute à la main.
 * Ce qui s'affiche comme calculé est celui de la fiche enregistrée, pas du
 * brouillon : il se met à jour à l'enregistrement.
 */
export function AllergenPanel({
  meal,
  catalog,
  added,
  onToggle,
  unlinked,
  draft,
  custom,
  onCustom,
}: {
  meal?: Meal;
  draft: DraftAllergens;
  catalog: { code: string; label: string }[];
  added: string[];
  onToggle: (code: string) => void;
  unlinked: number;
  custom: string;
  onCustom: (v: string) => void;
}) {
  const computed = meal?.allergens ?? [];
  const conditional = new Set(meal?.conditionalAllergens ?? []);
  const sources = meal?.allergenSources ?? {};
  const savedAdded = new Set(meal?.addedAllergens ?? []);
  // Calculé : une ligne l'apporte (si l'API dit lesquelles), sinon tout ce
  // qui n'a pas été ajouté à la main.
  // Un code ancien, hors des 14 : lecture seule, jamais renvoyé à l'API.
  const legacy = [...new Set([...computed, ...(meal?.addedAllergens ?? [])])].filter(
    (c) => !catalog.some((a) => a.code === c),
  );
  const isComputed = (code: string) =>
    computed.includes(code) && ((sources[code]?.length ?? 0) > 0 || !savedAdded.has(code));

  return (
    <div className="space-y-4">
      {unlinked > 0 && (
        <p className="flex items-start gap-2 rounded-md bg-cream-soft px-3.5 py-2.5 text-[12px] leading-relaxed text-[#8A6212]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {unlinked === 1
            ? "Une ligne n'est pas reliée à la liste commune : elle n'apporte aucun allergène au calcul."
            : `${unlinked} lignes ne sont pas reliées à la liste commune : elles n'apportent aucun allergène au calcul.`}{" "}
          Tant que toutes ne le sont pas, les allergènes ne peuvent pas être complets, donc ne
          peuvent pas être vérifiés : le plat n&apos;est pas réservable.
        </p>
      )}

      <div className="rounded-md border border-[rgba(0,35,75,0.1)] bg-cream-soft/60 p-3">
        <p className="field-label">Aperçu, recalculé à l&apos;enregistrement</p>
        {draft.firm.length === 0 && draft.conditional.length === 0 ? (
          <p className="text-[13px] text-ink-mid">Aucun allergène d&apos;après le brouillon.</p>
        ) : (
          <ul className="flex flex-wrap gap-1.5">
            {draft.firm.map((code) => (
              <li key={code} className="chip-danger">
                {catalog.find((a) => a.code === code)?.label ?? code}
              </li>
            ))}
            {draft.conditional.map((code) => (
              <li key={code} className="chip-muted">
                {catalog.find((a) => a.code === code)?.label ?? code} · si l&apos;ingrédient facultatif est utilisé
              </li>
            ))}
          </ul>
        )}
        {draft.incomplete && (
          <p className="mt-2 flex items-start gap-2 text-[12px] leading-relaxed text-[#8A6212]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            Incomplet : l&apos;enregistrement ne vaudra pas vérification
            {draft.unlinked > 0 &&
              ` (${draft.unlinked} ligne${draft.unlinked > 1 ? "s" : ""} non reliée${draft.unlinked > 1 ? "s" : ""})`}
            {draft.incompleteEntries > 0 &&
              ` (${draft.incompleteEntries} fiche${draft.incompleteEntries > 1 ? "s" : ""} d'ingrédient à compléter)`}
            .
          </p>
        )}
        {meal && (
          <p className="mt-2 text-xs text-ink-soft">
            Ci-dessous : la fiche enregistrée, qui reste la référence jusqu&apos;à l&apos;enregistrement.
          </p>
        )}
      </div>

      {!meal ? (
        <p className="text-[13px] text-ink-soft">
          Calculés à l&apos;enregistrement, d&apos;après les ingrédients.
        </p>
      ) : meal.allergensNone ? (
        <p className="text-[13px] text-success">
          Aucun des 14 allergènes : chaque ligne est reliée et n&apos;en apporte aucun.
        </p>
      ) : computed.length === 0 ? (
        <p className="text-[13px] text-ink-mid">
          Aucun allergène calculé pour l&apos;instant sur la fiche enregistrée.
        </p>
      ) : null}

      <div>
        <p className="field-label">Les 14 allergènes</p>
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {catalog.map((a) => {
            const calc = isComputed(a.code);
            const on = calc || added.includes(a.code);
            const names = sources[a.code] ?? [];
            return (
              <li key={a.code}>
                <label
                  className={cn(
                    "flex items-start gap-2 rounded-md border px-3 py-2 text-[13px]",
                    calc
                      ? "border-danger/30 bg-danger-soft/50 text-navy"
                      : on
                        ? "cursor-pointer border-danger/40 bg-danger-soft text-navy"
                        : "cursor-pointer border-[rgba(0,35,75,0.1)] text-ink-mid hover:border-danger/30",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    disabled={calc}
                    onChange={() => onToggle(a.code)}
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-navy"
                  />
                  <span className="min-w-0">
                    <span className="block font-medium">{a.label}</span>
                    {calc && (
                      <span className="block text-xs leading-relaxed text-ink-soft">
                        Calculé
                        {names.length > 0 ? ` : ${names.join(", ")}` : ""}
                        {conditional.has(a.code) && " · si l'ingrédient facultatif est utilisé"}
                      </span>
                    )}
                    {!calc && on && (
                      <span className="block text-xs text-ink-soft">Ajouté à la main</span>
                    )}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
          Un allergène calculé ne se décoche pas : retirez ou changez l&apos;ingrédient qui
          l&apos;apporte.
        </p>
      </div>

      {legacy.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {legacy.map((code) => (
            <li key={code} className="chip-danger italic">
              Code ancien ({code}) : hors des 14 allergènes réglementaires, à corriger
              {(sources[code]?.length ?? 0) > 0 && ` · ${sources[code].join(", ")}`}
            </li>
          ))}
        </ul>
      )}

      <Field label="Autres allergènes" hint="Hors des 14, séparés par des virgules.">
        <input
          value={custom}
          onChange={(e) => onCustom(e.target.value)}
          placeholder="coriandre, piment"
          className="input-base"
        />
      </Field>

      <p className="text-[12px] leading-relaxed text-ink-soft">
        {meal?.allergensVerifiedAt
          ? `Allergènes vérifiés le ${new Date(meal.allergensVerifiedAt).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })}. `
          : meal
            ? "Allergènes non vérifiés. "
            : ""}
        Pour une recette de la maison, votre enregistrement vaut vérification quand chaque ligne
        est reliée à un ingrédient de la liste commune dont la fiche est complète. Sinon la date
        reste vide, et le plat ne peut pas être réservé.
      </p>
    </div>
  );
}
