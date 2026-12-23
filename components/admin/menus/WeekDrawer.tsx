"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CalendarRange,
  Loader2,
  Plus,
  Save,
  Search,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import Drawer from "@/components/ui/Drawer";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toaster";
import { formatDate } from "@/lib/utils";
import { countryLabel } from "@/lib/countries";
import { catalogLabel } from "@/lib/catalog-labels";
import {
  isoWeekRange,
  useDeleteMenuWeek,
  useUpdateMenuWeek,
  type MealRow,
  type MenuWeek,
  type MenuWeekInput,
} from "@/lib/api/catalog";
import { memeOrdre, semaineErreur, type WeekDish, weekMealIds } from "./semaine";

/**
 * L'ardoise d'une semaine s'édite depuis le 16/10 : `PATCH` et
 * `DELETE /admin/menu-weeks/{id}` existent enfin, et ce tiroir cesse d'être
 * une vitrine. Deux choses se disent mieux ici qu'à travers une erreur d'API :
 *
 * - `mealIds` **remplace** la liste côté serveur. Le tiroir envoie donc
 *   toujours l'ardoise entière, jamais un ajout isolé ;
 * - déplacer une semaine échoue si la cible a déjà la sienne. La console a
 *   déjà la liste des semaines : autant le dire avant d'envoyer.
 */
export function WeekDrawer({
  week,
  onClose,
  meals,
  weeks,
}: {
  week: MenuWeek | null;
  onClose: () => void;
  meals: MealRow[];
  weeks: MenuWeek[];
}) {
  const toast = useToast();
  const update = useUpdateMenuWeek();
  const remove = useDeleteMenuWeek();

  const [picked, setPicked] = useState<string[]>([]);
  const [year, setYear] = useState(0);
  const [weekNumber, setWeekNumber] = useState(0);
  const [q, setQ] = useState("");
  const [aSupprimer, setASupprimer] = useState(false);

  /* Le tiroir reste monté d'une semaine à l'autre : le brouillon se recale sur
     la semaine ouverte, et seulement quand elle change. Un refetch qui renvoie
     le même id ne doit pas effacer une ardoise en cours de composition. */
  const chargee = useRef<string | null>(null);
  useEffect(() => {
    if (!week) {
      chargee.current = null;
      return;
    }
    if (chargee.current === week.id) return;
    chargee.current = week.id;
    setPicked(weekMealIds(week));
    setYear(week.year);
    setWeekNumber(week.weekNumber);
    setQ("");
    setASupprimer(false);
  }, [week]);

  /* Un plat retenu peut venir de la semaine (que l'API déplie) comme de la
     bibliothèque (quand elle ne renvoie que des ids). */
  const connus = useMemo(() => {
    const map = new Map<string, WeekDish>();
    for (const m of meals) {
      map.set(m.id, {
        id: m.id,
        name: m.name,
        imageUrl: m.imageUrl,
        country: m.country,
      });
    }
    for (const m of week?.meals ?? []) map.set(m.id, m);
    return map;
  }, [meals, week]);

  const retenus = picked.map(
    (id) =>
      connus.get(id) ?? {
        id,
        name: "Plat absent du catalogue",
        imageUrl: null,
        country: null,
      },
  );

  const terme = q.trim().toLowerCase();
  const suggestions = useMemo(() => {
    const dedans = new Set(picked);
    return meals
      .filter((m) => !dedans.has(m.id))
      .filter(
        (m) =>
          !terme ||
          m.name.toLowerCase().includes(terme) ||
          (countryLabel(m.country) || "").toLowerCase().includes(terme),
      )
      .slice(0, 12);
  }, [meals, picked, terme]);

  const range = isoWeekRange(year, weekNumber);
  const cible = year > 2000 && weekNumber >= 1 && weekNumber <= 53;
  const occupee = week
    ? (weeks.find(
        (w) => w.id !== week.id && w.year === year && w.weekNumber === weekNumber,
      ) ?? null)
    : null;

  const deplacee = week
    ? year !== week.year || weekNumber !== week.weekNumber
    : false;
  const recomposee = week ? !memeOrdre(picked, weekMealIds(week)) : false;
  const modifiee = deplacee || recomposee;
  const envoyable = modifiee && cible && !occupee && !update.isPending;

  function enregistrer() {
    if (!week || !envoyable) return;
    const patch: Partial<MenuWeekInput> = {};
    if (deplacee) {
      patch.year = year;
      patch.weekNumber = weekNumber;
    }
    if (recomposee) patch.mealIds = picked;

    update.mutate(
      { id: week.id, patch },
      {
        onSuccess: () =>
          toast.success(
            `Semaine ${weekNumber} · ${year} enregistrée`,
            picked.length === 0
              ? "L'ardoise est vide : les clients ne verront rien cette semaine-là."
              : `${picked.length} plat${picked.length > 1 ? "s" : ""} à l'ardoise.`,
          ),
        onError: (e) => toast.error("Enregistrement refusé", semaineErreur(e)),
      },
    );
  }

  return (
    <Drawer
      open={week !== null}
      onClose={onClose}
      eyebrow={
        week ? `Semaine ${week.weekNumber} · ${week.year}` : undefined
      }
      title={
        week
          ? `${formatDate(isoWeekRange(week.year, week.weekNumber).start.toISOString())} → ${formatDate(isoWeekRange(week.year, week.weekNumber).end.toISOString())}`
          : undefined
      }
      footer={
        <div className="flex gap-2">
          <button onClick={onClose} className="btn btn-ghost flex-1">
            Fermer
          </button>
          <button
            onClick={enregistrer}
            disabled={!envoyable}
            className="btn btn-primary flex-1"
          >
            {update.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <Save className="h-4 w-4" aria-hidden />
            )}
            {modifiee ? "Enregistrer" : "Aucun changement"}
          </button>
        </div>
      }
    >
      {week && (
        <div className="space-y-5">
          {/* ── Ce que les clients verront, dans l'ordre ── */}
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">
              <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden /> À
              l&apos;ardoise ({retenus.length})
            </p>
            {retenus.length === 0 ? (
              <p className="rounded-xl bg-cream-soft px-3.5 py-3 text-[13px] text-ink-soft">
                Aucun plat : les clients ne verront rien cette semaine-là.
                Ajoutez-en ci-dessous, ou supprimez l&apos;ardoise.
              </p>
            ) : (
              <ul className="space-y-2">
                {retenus.map((m, i) => (
                  <li
                    key={m.id}
                    className="flex items-center gap-2.5 rounded-xl bg-paper p-2.5"
                  >
                    <span
                      aria-hidden
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-xs bg-cream-soft tabular-nums text-xs font-semibold text-navy"
                    >
                      {i + 1}
                    </span>
                    {m.imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={m.imageUrl}
                        alt=""
                        className="h-10 w-10 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cream-deep text-ink-soft"
                      >
                        <UtensilsCrossed className="h-4 w-4" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-navy">
                        {m.name}
                      </p>
                      <p className="text-xs text-ink-soft">
                        {countryLabel(m.country) || "—"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPicked(picked.filter((p) => p !== m.id))}
                      aria-label={`Retirer ${m.name} de l'ardoise`}
                      className="hit shrink-0 rounded-md p-1.5 text-ink-soft transition-colors hover:bg-danger-soft hover:text-danger"
                    >
                      <X className="h-4 w-4" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* ── La bibliothèque de la maison, filtrée ── */}
          <div>
            <label className="field-label" htmlFor="week-search">
              Ajouter un plat
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-soft"
                aria-hidden
              />
              <input
                id="week-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Nom du plat, pays…"
                className="input-base w-full pl-9"
              />
            </div>

            {suggestions.length === 0 ? (
              <p className="mt-2 text-[12px] text-ink-soft">
                {terme
                  ? "Aucun plat de la maison ne correspond."
                  : "Toute la bibliothèque est déjà à l'ardoise."}
              </p>
            ) : (
              <ul className="mt-2 max-h-72 space-y-1.5 overflow-y-auto pr-1">
                {suggestions.map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => setPicked([...picked, m.id])}
                      className="flex w-full items-center gap-2.5 rounded-xl bg-cream-soft p-2 text-left transition-colors hover:bg-cream-deep"
                    >
                      {m.imageUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={m.imageUrl}
                          alt=""
                          className="h-9 w-9 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <span
                          aria-hidden
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-paper text-ink-soft"
                        >
                          <UtensilsCrossed className="h-3.5 w-3.5" />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-navy">
                          {m.name}
                        </span>
                        <span className="block truncate text-xs text-ink-soft">
                          {[
                            countryLabel(m.country) || null,
                            m.status !== "published"
                              ? catalogLabel[m.status]
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "—"}
                        </span>
                      </span>
                      {m.status !== "published" && (
                        <Badge tone="warning" dot>
                          Pas en ligne
                        </Badge>
                      )}
                      <Plus
                        className="h-4 w-4 shrink-0 text-ink-soft"
                        aria-hidden
                      />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* ── Déplacer l'ardoise sur une autre semaine ISO ── */}
          <div className="hairline border-t pt-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">
              <CalendarRange className="h-3.5 w-3.5" aria-hidden /> Semaine ISO
            </p>
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="field-label" htmlFor="week-number">
                  Semaine
                </label>
                <input
                  id="week-number"
                  type="number"
                  min={1}
                  max={53}
                  value={weekNumber || ""}
                  onChange={(e) => setWeekNumber(Number(e.target.value))}
                  aria-invalid={!cible}
                  className="input-base mt-1.5 w-full"
                />
              </div>
              <div className="flex-1">
                <label className="field-label" htmlFor="week-year">
                  Année
                </label>
                <input
                  id="week-year"
                  type="number"
                  min={2024}
                  max={2100}
                  value={year || ""}
                  onChange={(e) => setYear(Number(e.target.value))}
                  aria-invalid={!cible}
                  className="input-base mt-1.5 w-full"
                />
              </div>
            </div>
            {cible && (
              <p className="mt-2 tabular-nums text-xs text-ink-soft">
                {formatDate(range.start.toISOString())} →{" "}
                {formatDate(range.end.toISOString())}
              </p>
            )}
            {occupee && (
              <p className="mt-2 flex items-start gap-1.5 text-[12px] leading-relaxed text-danger">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                La semaine {weekNumber} · {year} a déjà son ardoise
                {occupee.mealIds?.length
                  ? ` (${occupee.mealIds.length} plats)`
                  : ""}
                . Supprimez-la d&apos;abord, ou choisissez une autre semaine.
              </p>
            )}
          </div>

          {/* ── Zone sans retour ── */}
          <div className="hairline border-t pt-4">
            <button
              onClick={() => setASupprimer(true)}
              disabled={remove.isPending}
              className="btn btn-sm text-danger hover:bg-danger-soft"
            >
              {remove.isPending ? (
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
              ) : (
                <Trash2 className="h-3 w-3" aria-hidden />
              )}
              Supprimer cette ardoise
            </button>
          </div>

          <ConfirmDialog
            open={aSupprimer}
            onClose={() => setASupprimer(false)}
            onConfirm={() =>
              remove.mutate(week.id, {
                onSuccess: () => {
                  toast.success(
                    `Semaine ${week.weekNumber} · ${week.year} supprimée`,
                  );
                  setASupprimer(false);
                  onClose();
                },
                onError: (e) =>
                  toast.error("La suppression a échoué", semaineErreur(e)),
              })
            }
            pending={remove.isPending}
            tone="danger"
            title={`Supprimer l'ardoise de la semaine ${week.weekNumber} ?`}
            lead={`Les clients ne verront plus rien pour la semaine du ${formatDate(isoWeekRange(week.year, week.weekNumber).start.toISOString())}.`}
            detail="Les plats restent au catalogue : seule leur place sur cette ardoise disparaît. Il faudra recomposer la semaine pour la reproposer."
            confirmLabel="Supprimer l'ardoise"
          />
        </div>
      )}
    </Drawer>
  );
}
