"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarRange,
  Clock,
  Flame,
  LayoutList,
  Plus,
  ShoppingBasket,
  UtensilsCrossed,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import FilterSelect from "@/components/ui/FilterSelect";
import FilterTabs from "@/components/ui/FilterTabs";
import SearchField from "@/components/ui/SearchField";
import { Case, ToutChoisir, useSelection } from "@/components/ui/Selection";
import ViewToggle, { useVue } from "@/components/ui/ViewToggle";
import MealDrawer from "@/components/admin/MealDrawer";
import MenuDrawer from "@/components/admin/MenuDrawer";
import { CaseCarte, CatalogBatchActions, Vignette } from "@/components/admin/CatalogBatchActions";
import { cn, formatDate } from "@/lib/utils";
import { countryLabel } from "@/lib/countries";
import { chercherPlats } from "@/lib/plats-recherche";
import { catalogLabel, catalogTone, periodLabel } from "@/lib/catalog-labels";
import { useDiets, refLabel } from "@/lib/api/referentials";
import {
  currentIsoWeek,
  isoWeekRange,
  useLabsFoodMenus,
  useMeals,
  useMenuWeeks,
} from "@/lib/api/catalog";
import {
  alphabetique,
  type Filter,
  menuDishes,
  NONE,
  type Tab,
  type Tri,
  TRIS,
} from "@/components/admin/menus/tri";
import { weekMeals } from "@/components/admin/menus/semaine";
import { Section } from "@/components/admin/menus/Section";
import { WeekDrawer } from "@/components/admin/menus/WeekDrawer";

export default function MenusPage() {
  const [tab, setTab] = useState<Tab>("plats");
  const [filter, setFilter] = useState<Filter>("all");
  // Retour de recette du 26/11 : retrouver un plat dans la bibliothèque.
  const [recherche, setRecherche] = useState("");
  const [rechercheMenus, setRechercheMenus] = useState("");
  const [tri, setTri] = useState<Tri>("az");
  const [triMenus, setTriMenus] = useState<Tri>("az");
  const [vue, setVue] = useVue("plats");
  const [vueMenus, setVueMenus] = useVue("menus");
  const [mealId, setMealId] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  /* L'id, pas l'objet : après un PATCH la semaine ouverte doit se relire dans
     la liste rafraîchie, pas rester sur l'instantané du clic. */
  const [weekId, setWeekId] = useState<string | null>(null);

  const meals = useMeals();
  const menus = useLabsFoodMenus();
  const weeks = useMenuWeeks();
  const diets = useDiets();

  const allMeals = meals.data ?? NONE;
  const allMenus = menus.data ?? [];
  const allWeeks = weeks.data ?? [];

  const selectedMeal = allMeals.find((m) => m.id === mealId) ?? null;
  const selectedMenu = allMenus.find((m) => m.id === menuId) ?? null;
  const selectedWeek = allWeeks.find((w) => w.id === weekId) ?? null;

  const counts = useMemo(
    () =>
      allMeals.reduce<Record<string, number>>((acc, m) => {
        acc[m.status] = (acc[m.status] ?? 0) + 1;
        return acc;
      }, {}),
    [allMeals],
  );

  const filtered = chercherPlats(
    filter === "all" ? allMeals : allMeals.filter((m) => m.status === filter),
    recherche,
    (code) => countryLabel(code) || "",
  ).sort(alphabetique((m) => m.name, tri));
  const menusTrouves = chercherPlats(
    allMenus.map((menu) => ({ menu, name: menu.title, description: menu.pitch })),
    rechercheMenus,
    () => "",
  )
    .map(({ menu }) => menu)
    .sort(alphabetique((m) => m.title, triMenus));

  const tiroirOuvert = mealId !== null || menuId !== null || weekId !== null;
  const choixPlats = useSelection(filtered, tiroirOuvert || tab !== "plats");
  const choixMenus = useSelection(menusTrouves, tiroirOuvert || tab !== "menus");

  // La semaine en cours, telle que l'API la connaît.
  const now = currentIsoWeek();
  const thisWeek = allWeeks.find(
    (w) => w.year === now.year && w.weekNumber === now.week,
  );
  const thisWeekMeals = weekMeals(thisWeek, allMeals);

  return (
    <div className="space-y-6">
      {/* ── La semaine en cours ─────────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden rounded-3xl bg-teal p-6 text-white lg:p-7"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-terra/25 blur-3xl"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-terra-soft">
              Semaine {now.week} · {now.year}
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold lg:text-3xl">
              {weeks.isPending
                ? "Lecture de la semaine…"
                : thisWeek
                  ? "Menu de la semaine en ligne"
                  : "Aucun menu pour cette semaine"}
            </h2>
            <p className="mt-1 text-sm text-white/65">
              {weeks.isPending
                ? " "
                : thisWeek
                  ? `${thisWeekMeals.length} plat${thisWeekMeals.length > 1 ? "s" : ""} proposé${thisWeekMeals.length > 1 ? "s" : ""} aux clients.`
                  : "Les clients ne voient rien tant que la semaine n'est pas composée."}
            </p>
          </div>
          <Link
            href="/menus/composer"
            className="btn bg-white text-teal hover:bg-cream"
          >
            <Plus className="h-4 w-4" aria-hidden />
            {thisWeek ? "Composer une semaine" : "Composer la semaine"}
          </Link>
        </div>
        {thisWeekMeals.length > 0 && (
          <div className="relative mt-5 flex flex-wrap gap-2">
            {thisWeekMeals.map((m) => (
              <span
                key={m.id}
                className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs"
              >
                {m.name}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* ── Onglets ─────────────────────────────────────────────────────────── */}
      <div
        role="tablist"
        aria-label="Patrimoine du catalogue"
        className="hairline flex w-full items-center gap-1 rounded-full border bg-paper p-1 sm:w-auto sm:self-start"
      >
        {(
          [
            {
              id: "plats",
              Icon: UtensilsCrossed,
              label: "Plats",
              n: allMeals.length,
            },
            {
              id: "menus",
              Icon: LayoutList,
              label: "Menus",
              n: allMenus.length,
            },
            {
              id: "semaines",
              Icon: CalendarRange,
              label: "Semaines",
              n: allWeeks.length,
            },
          ] as const
        ).map(({ id, Icon, label, n }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors sm:flex-none",
              tab === id
                ? "bg-navy text-white"
                : "text-ink-mid hover:text-navy",
            )}
          >
            <Icon className="h-4 w-4" aria-hidden />
            {label}
            <span
              className={cn(
                "tabular-nums text-xs",
                tab === id ? "text-white/60" : "text-ink-soft",
              )}
            >
              {n}
            </span>
          </button>
        ))}
      </div>

      {/* ── Plats ───────────────────────────────────────────────────────────── */}
      {tab === "plats" && (
        <Section
          query={meals}
          empty={{
            Icon: UtensilsCrossed,
            title: "La bibliothèque est vide",
            text: "Les plats écrits ici composent les menus Lab's Food et les semaines proposées aux clients.",
            href: "/menus/nouveau",
            cta: "Écrire un plat",
          }}
          count={allMeals.length}
        >
          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <FilterTabs<Filter>
                value={filter}
                onChange={(f) => {
                  setFilter(f);
                  choixPlats.vider();
                }}
                options={[
                  { id: "all", label: "Tous les plats", count: allMeals.length },
                  {
                    id: "published",
                    label: "Publiés",
                    count: counts.published ?? 0,
                  },
                  { id: "draft", label: "Brouillons", count: counts.draft ?? 0 },
                  {
                    id: "archived",
                    label: "Archivés",
                    count: counts.archived ?? 0,
                  },
                ]}
              />
              <Link href="/menus/nouveau" className="btn btn-primary shrink-0">
                <Plus className="h-4 w-4" aria-hidden /> Nouveau plat
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <SearchField
                value={recherche}
                onChange={(v) => {
                  setRecherche(v);
                  choixPlats.vider();
                }}
                placeholder="Rechercher un plat…"
                label="Rechercher un plat par son nom, sa description ou son pays"
                className="w-full sm:w-72"
              />
              <FilterSelect<Tri>
                label="Trier les plats"
                value={tri}
                onChange={setTri}
                options={TRIS}
                className="w-full sm:w-48"
              />
              <div className="sm:ml-auto">
                <ViewToggle value={vue} onChange={setVue} />
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            recherche.trim() ? (
              <div className="card flex flex-wrap items-center justify-between gap-3 p-6">
                <p className="text-sm text-ink-soft">
                  Aucun plat ne correspond à « {recherche.trim()} ».
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setRecherche("");
                    choixPlats.vider();
                  }}
                  className="btn btn-outline btn-sm"
                >
                  Effacer la recherche
                </button>
              </div>
            ) : (
              <p className="card p-6 text-sm text-ink-soft">
                Aucun plat dans cet état.
              </p>
            )
          ) : vue === "liste" ? (
            <div className="card overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ width: 48 }}>
                      <Case
                        checked={choixPlats.choisis.length === filtered.length}
                        partielle={choixPlats.choisis.length > 0}
                        onChange={(oui) => (oui ? choixPlats.tout() : choixPlats.vider())}
                        label="Sélectionner tous les plats affichés"
                      />
                    </th>
                    <th>Plat</th>
                    <th>Origine</th>
                    <th>Préparation</th>
                    <th>Portions</th>
                    <th>État</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <Case
                          checked={choixPlats.a(m.id)}
                          onChange={() => choixPlats.basculer(m.id)}
                          label={`Sélectionner ${m.name}`}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => setMealId(m.id)}
                          className="flex min-h-10 items-center gap-3 text-left font-semibold text-navy underline-offset-2 hover:underline"
                        >
                          <Vignette src={m.imageUrl} />
                          {m.name}
                        </button>
                      </td>
                      <td className={m.country ? "text-ink-mid" : "text-ink-soft"}>
                        {countryLabel(m.country) || "À renseigner"}
                      </td>
                      <td className="whitespace-nowrap text-ink-mid">{m.prepTime} min</td>
                      <td className="text-ink-mid">{m.portions ?? "—"}</td>
                      <td>
                        <Badge tone={catalogTone[m.status]} dot>
                          {catalogLabel[m.status]}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <>
              <ToutChoisir
                n={filtered.length}
                choisis={choixPlats.choisis.length}
                nom={{ un: "le plat affiché", plusieurs: "plats affichés" }}
                onTout={choixPlats.tout}
                onVider={choixPlats.vider}
                className="px-1"
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filtered.map((m) => (
                  <article
                    key={m.id}
                    className={cn(
                      "card card-hover relative overflow-hidden text-left",
                      choixPlats.a(m.id) && "ring-2 ring-navy",
                    )}
                  >
                    <CaseCarte
                      checked={choixPlats.a(m.id)}
                      onChange={() => choixPlats.basculer(m.id)}
                      label={`Sélectionner ${m.name}`}
                    />
                    <button
                      type="button"
                      onClick={() => setMealId(m.id)}
                      className="block w-full text-left"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-cream-deep">
                        {m.imageUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={m.imageUrl}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center text-ink-soft">
                            <UtensilsCrossed className="h-7 w-7" aria-hidden />
                          </span>
                        )}
                        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-md bg-paper/92 px-2 py-1">
                          <Badge tone={catalogTone[m.status]} dot>
                            {catalogLabel[m.status]}
                          </Badge>
                        </div>
                        {m.isFeatured && (
                          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-navy/85 px-2 py-1 text-xs font-semibold uppercase text-terra-soft">
                            <Flame className="h-3 w-3" aria-hidden /> Vedette
                          </span>
                        )}
                      </div>
                      <div className="p-4">
                        <p className="text-xs uppercase tracking-wide text-terra-ink">
                          {countryLabel(m.country) || "Origine à renseigner"}
                        </p>
                        <h3 className="mt-1 line-clamp-2 font-display text-sm font-bold leading-tight text-navy">
                          {m.name}
                        </h3>
                        {m.description && (
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-soft">
                            {m.description}
                          </p>
                        )}
                        <div className="mt-3 flex flex-wrap gap-1">
                          {m.dietaryTags.slice(0, 3).map((t) => (
                            <span key={t} className="chip-teal">
                              {refLabel(diets.data, t)}
                            </span>
                          ))}
                        </div>
                        <div className="hairline mt-3 flex items-center justify-between border-t pt-2.5 text-xs text-ink-soft">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" aria-hidden />
                            {m.prepTime} min
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <UtensilsCrossed className="h-3 w-3" aria-hidden />
                            {m.portions ?? "—"} portions
                          </span>
                        </div>
                      </div>
                    </button>
                  </article>
                ))}
              </div>
            </>
          )}

          <CatalogBatchActions
            genre="meals"
            nom={{ un: "plat", plusieurs: "plats" }}
            lignes={choixPlats.choisis.map((m) => ({ id: m.id, nom: m.name }))}
            archivables={choixPlats.choisis
              .filter((m) => m.status !== "archived")
              .map((m) => ({ id: m.id, nom: m.name }))}
            onVider={choixPlats.vider}
          />
        </Section>
      )}

      {/* ── Menus Lab's Food ────────────────────────────────────────────────── */}
      {tab === "menus" && (
        <Section
          query={menus}
          empty={{
            Icon: LayoutList,
            title: "Aucun menu Lab's Food",
            text: "Un menu assemble des plats de la maison. Publié, il devient une suggestion que tout batch cooker peut adopter.",
            href: "/menus/composer",
            cta: "Composer un menu",
          }}
          count={allMenus.length}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-mid tabular-nums">
              {allMenus.length} menu{allMenus.length > 1 ? "s" : ""} au
              catalogue.
            </p>
            <Link href="/menus/composer" className="btn btn-primary">
              <Plus className="h-4 w-4" aria-hidden /> Composer un menu
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <SearchField
              value={rechercheMenus}
              onChange={(v) => {
                setRechercheMenus(v);
                choixMenus.vider();
              }}
              placeholder="Rechercher un menu…"
              label="Rechercher un menu par son titre ou sa présentation"
              className="w-full sm:w-72"
            />
            <FilterSelect<Tri>
              label="Trier les menus"
              value={triMenus}
              onChange={setTriMenus}
              options={TRIS}
              className="w-full sm:w-48"
            />
            <div className="sm:ml-auto">
              <ViewToggle value={vueMenus} onChange={setVueMenus} />
            </div>
          </div>

          {menusTrouves.length === 0 ? (
            <div className="card flex flex-wrap items-center justify-between gap-3 p-6">
              <p className="text-sm text-ink-soft">
                Aucun menu ne correspond à « {rechercheMenus.trim()} ».
              </p>
              <button
                type="button"
                onClick={() => {
                  setRechercheMenus("");
                  choixMenus.vider();
                }}
                className="btn btn-outline btn-sm"
              >
                Effacer la recherche
              </button>
            </div>
          ) : vueMenus === "liste" ? (
            <div className="card overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ width: 48 }}>
                      <Case
                        checked={choixMenus.choisis.length === menusTrouves.length}
                        partielle={choixMenus.choisis.length > 0}
                        onChange={(oui) => (oui ? choixMenus.tout() : choixMenus.vider())}
                        label="Sélectionner tous les menus affichés"
                      />
                    </th>
                    <th>Menu</th>
                    <th>Moment</th>
                    <th>Plats</th>
                    <th>Courses</th>
                    <th>État</th>
                  </tr>
                </thead>
                <tbody>
                  {menusTrouves.map((menu) => (
                    <tr key={menu.id}>
                      <td>
                        <Case
                          checked={choixMenus.a(menu.id)}
                          onChange={() => choixMenus.basculer(menu.id)}
                          label={`Sélectionner ${menu.title}`}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => setMenuId(menu.id)}
                          className="flex min-h-10 items-center gap-3 text-left font-semibold text-navy underline-offset-2 hover:underline"
                        >
                          <Vignette src={menu.imageUrl} />
                          {menu.title}
                        </button>
                      </td>
                      <td className="text-ink-mid">
                        {menu.period ? periodLabel[menu.period] : "—"}
                      </td>
                      <td className="text-ink-mid">{menuDishes(menu, allMeals).length}</td>
                      <td className="whitespace-nowrap text-ink-mid">
                        {menu.shoppingIncluded ? "Courses incluses" : "Sans courses"}
                      </td>
                      <td>
                        <Badge tone={catalogTone[menu.status]} dot>
                          {catalogLabel[menu.status]}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <>
              <ToutChoisir
                n={menusTrouves.length}
                choisis={choixMenus.choisis.length}
                nom={{ un: "le menu affiché", plusieurs: "menus affichés" }}
                onTout={choixMenus.tout}
                onVider={choixMenus.vider}
                className="px-1"
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {menusTrouves.map((menu) => {
                  const dishes = menuDishes(menu, allMeals);
                  return (
                    <article
                      key={menu.id}
                      className={cn(
                        "card card-hover relative overflow-hidden",
                        choixMenus.a(menu.id) && "ring-2 ring-navy",
                      )}
                    >
                      <CaseCarte
                        checked={choixMenus.a(menu.id)}
                        onChange={() => choixMenus.basculer(menu.id)}
                        label={`Sélectionner ${menu.title}`}
                      />
                      <button
                        type="button"
                        onClick={() => setMenuId(menu.id)}
                        className="block w-full text-left"
                      >
                        {menu.imageUrl && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={menu.imageUrl}
                            alt=""
                            className="aspect-[16/9] w-full object-cover"
                          />
                        )}
                        <div className={cn("p-5", !menu.imageUrl && "pl-14")}>
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-xs uppercase tracking-[0.16em] text-terra-ink">
                                {menu.period ? periodLabel[menu.period] : "Menu"}
                              </p>
                              <h3 className="mt-0.5 font-display text-base font-bold leading-tight text-navy">
                                {menu.title}
                              </h3>
                            </div>
                            <Badge tone={catalogTone[menu.status]} dot>
                              {catalogLabel[menu.status]}
                            </Badge>
                          </div>

                          {menu.pitch && (
                            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-soft">
                              {menu.pitch}
                            </p>
                          )}

                          <div className="mt-4 flex -space-x-2">
                            {dishes.slice(0, 5).map((m) =>
                              m.imageUrl ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  key={m.id}
                                  src={m.imageUrl}
                                  alt=""
                                  className="h-9 w-9 rounded-lg border-2 border-paper object-cover"
                                />
                              ) : (
                                <span
                                  key={m.id}
                                  aria-hidden
                                  className="h-9 w-9 rounded-lg border-2 border-paper bg-cream-deep"
                                />
                              ),
                            )}
                            {dishes.length > 5 && (
                              <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-paper bg-cream-deep text-xs font-semibold text-ink-mid tabular-nums">
                                +{dishes.length - 5}
                              </span>
                            )}
                          </div>

                          <div className="hairline mt-3 flex items-center justify-between border-t pt-3 text-xs text-ink-soft">
                            <span className="inline-flex items-center gap-1.5">
                              <UtensilsCrossed
                                className="h-3.5 w-3.5"
                                aria-hidden
                              />
                              {dishes.length} plat{dishes.length > 1 ? "s" : ""}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <ShoppingBasket className="h-3.5 w-3.5" aria-hidden />
                              {menu.shoppingIncluded
                                ? "Courses incluses"
                                : "Sans courses"}
                            </span>
                          </div>
                        </div>
                      </button>
                    </article>
                  );
                })}
              </div>
            </>
          )}

          <CatalogBatchActions
            genre="menus"
            nom={{ un: "menu", plusieurs: "menus" }}
            lignes={choixMenus.choisis.map((m) => ({ id: m.id, nom: m.title }))}
            archivables={choixMenus.choisis
              .filter((m) => m.status !== "archived")
              .map((m) => ({ id: m.id, nom: m.title }))}
            onVider={choixMenus.vider}
          />
        </Section>
      )}

      {/* ── Semaines ────────────────────────────────────────────────────────── */}
      {tab === "semaines" && (
        <Section
          query={weeks}
          empty={{
            Icon: CalendarRange,
            title: "Aucune semaine composée",
            text: "Une semaine rassemble les plats que les clients verront sur l'ardoise, du lundi au dimanche.",
            href: "/menus/composer",
            cta: "Composer une semaine",
          }}
          count={allWeeks.length}
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-mid tabular-nums">
              {allWeeks.length} semaine{allWeeks.length > 1 ? "s" : ""} composée
              {allWeeks.length > 1 ? "s" : ""}.
            </p>
            <Link href="/menus/composer" className="btn btn-primary">
              <Plus className="h-4 w-4" aria-hidden /> Composer une semaine
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...allWeeks]
              .sort((a, b) => b.year - a.year || b.weekNumber - a.weekNumber)
              .map((w) => {
                const list = weekMeals(w, allMeals);
                const range = isoWeekRange(w.year, w.weekNumber);
                const isNow = w.year === now.year && w.weekNumber === now.week;
                return (
                  <article
                    key={w.id ?? `${w.year}-${w.weekNumber}`}
                    className={cn(
                      "card card-hover",
                      isNow && "ring-1 ring-teal/35",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setWeekId(w.id)}
                      className="block w-full p-5 text-left"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-[0.16em] text-terra-ink">
                            Semaine {w.weekNumber} · {w.year}
                          </p>
                          <h3 className="mt-0.5 font-display text-base font-bold text-navy tabular-nums">
                            {formatDate(range.start.toISOString())}
                          </h3>
                          <p className="mt-0.5 text-xs text-ink-soft tabular-nums">
                            jusqu&apos;au {formatDate(range.end.toISOString())}
                          </p>
                        </div>
                        {isNow ? (
                          <Badge tone="teal" dot>
                            En cours
                          </Badge>
                        ) : w.status ? (
                          <Badge tone={catalogTone[w.status]} dot>
                            {catalogLabel[w.status]}
                          </Badge>
                        ) : null}
                      </div>

                      <div className="mt-4 flex -space-x-2">
                        {list.slice(0, 5).map((m) =>
                          m.imageUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              key={m.id}
                              src={m.imageUrl}
                              alt=""
                              className="h-9 w-9 rounded-lg border-2 border-paper object-cover"
                            />
                          ) : (
                            <span
                              key={m.id}
                              aria-hidden
                              className="h-9 w-9 rounded-lg border-2 border-paper bg-cream-deep"
                            />
                          ),
                        )}
                        {list.length > 5 && (
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-paper bg-cream-deep text-xs font-semibold text-ink-mid tabular-nums">
                            +{list.length - 5}
                          </span>
                        )}
                      </div>

                      <p className="hairline mt-3 flex items-center gap-1.5 border-t pt-3 text-xs text-ink-soft">
                        <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden />
                        {list.length} plat{list.length > 1 ? "s" : ""} à
                        l&apos;ardoise
                      </p>
                    </button>
                  </article>
                );
              })}
          </div>
        </Section>
      )}

      <MealDrawer
        meal={selectedMeal}
        open={selectedMeal !== null}
        onClose={() => setMealId(null)}
        editHref={
          selectedMeal
            ? `/menus/nouveau?id=${selectedMeal.id}`
            : "/menus/nouveau"
        }
      />

      <MenuDrawer
        menu={selectedMenu}
        open={selectedMenu !== null}
        onClose={() => setMenuId(null)}
      />

      <WeekDrawer
        week={selectedWeek}
        onClose={() => setWeekId(null)}
        meals={allMeals}
        weeks={allWeeks}
      />
    </div>
  );
}
