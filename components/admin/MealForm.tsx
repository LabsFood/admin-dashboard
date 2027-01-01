"use client";

import { useState } from "react";
import InfoPopover from "@/components/ui/InfoPopover";
import { liveReadiness, problemText } from "@/lib/readiness";
import Link from "next/link";
import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { AlertTriangle, ArrowLeft, Check, Flame, Info, Loader2, Save } from "lucide-react";
import { useToast } from "@/components/ui/Toaster";
import { cn } from "@/lib/utils";
import { COUNTRIES, regionOf } from "@/lib/countries";
import { catalogLabel, continentLabel, difficultyLabel } from "@/lib/catalog-labels";
import {
  DECLARED_DIETS,
  refLabel,
  useAllergens,
  useComputedDiets,
  useDiets,
  useDishCategories,
  useRecipeProfiles,
  useReheatModes,
} from "@/lib/api/referentials";
import {
  useCreateMeal,
  useUpdateMeal,
  type Continent,
  type Difficulty,
  type DishCategory,
  type Meal,
  type MealInput,
  type MealStatus,
} from "@/lib/api/catalog";
import SectionCard, { type SectionNote } from "@/components/ui/SectionCard";
import {
  MAX_LINES,
  STORAGE_METHODS,
  cleanLines,
  cleanReheating,
  cleanSteps,
  cleanStorage,
  draftAllergens,
  freezableOf,
  DEFAULT_FREEZER_MONTHS,
  lineBlank,
  lineProblem,
  MONTHS,
  readLineRows,
  readSteps,
  seasonsLine,
  reheatModesOf,
  storageProblem,
  toStepRow,
  type Freezable,
  type LineRow,
  type StepRow,
  type StorageForm,
} from "@/lib/recipe-fields";
import { ApiError } from "@/lib/api/client";
import {
  errorCode,
  type LineIssues,
  lineIssuesOf,
  NO_ISSUES,
  saveErrorMessage,
  type SectionKey,
  sectionOfProblem,
} from "./meal-form/erreurs";
import { capitalize, CONTINENTS_BY_NAME, DIFFICULTIES, STATUSES } from "./meal-form/constantes";
import { ChipGroup, Field } from "./meal-form/Champs";
import { PhotoField } from "./meal-form/PhotoField";
import { AllergenPanel } from "./meal-form/AllergenPanel";
import { IngredientRows } from "./meal-form/Ingredients";
import { StepRows } from "./meal-form/StepRows";

export default function MealForm({
  meal,
  prefill,
  imported,
  variant,
  backHref,
}: {
  meal?: Meal;
  /** Création seulement : des champs déjà remplis (import par IA), à relire. */
  prefill?: Partial<Meal>;
  /** L'import d'où vient `prefill` : sa source et l'heure de l'envoi (mesure J1). */
  imported?: { source: string; startedAt: string };
  variant: "menu" | "recette";
  backHref: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const create = useCreateMeal();
  const update = useUpdateMeal();
  const diets = useDiets();
  const allergens = useAllergens();
  const categories = useDishCategories();
  const reheatModes = useReheatModes();
  const computedDiets = useComputedDiets();
  const profileList = useRecipeProfiles();

  const isEdit = Boolean(meal);
  const isRecette = variant === "recette";
  const noun = isRecette ? "la recette" : "le plat";

  // La version de la fiche telle que le formulaire l'a lue, figée comme ses champs :
  // une relecture de la bibliothèque (retour sur l'onglet, invalidation) apporte la
  // version d'un autre onglet, et l'envoyer avec nos champs anciens écraserait la
  // fiche plus récente sans 409.
  const [readLockVersion] = useState(meal?.lockVersion);
  // Le temps de création (mesure J1, comme côté cuisinier) : depuis l'envoi de
  // l'import, ou depuis l'ouverture du formulaire pour une saisie à la main.
  const [openedAt] = useState(() => Date.now());
  // Les valeurs de départ : la fiche modifiée, sinon un brouillon importé.
  const src: Partial<Meal> | undefined = meal ?? prefill;
  const [name, setName] = useState(src?.name ?? "");
  const [description, setDescription] = useState(src?.description ?? "");
  const [country, setCountry] = useState(src?.country ?? "");
  const [continent, setContinent] = useState<Continent | "">(src?.continent ?? "");
  const [imageUrl, setImageUrl] = useState(src?.imageUrl ?? "");
  const [portions, setPortions] = useState(src?.portions ?? 4);
  const [prepTime, setPrepTime] = useState(src?.prepTime ?? 45);
  const [cookTime, setCookTime] = useState<number | "">(src?.cookTime ?? "");
  const [calories, setCalories] = useState<number | "">(src?.calories ?? "");
  const [difficulty, setDifficulty] = useState<Difficulty | "">(src?.difficulty ?? "");
  const [category, setCategory] = useState<DishCategory | "">(src?.category ?? "");
  const [dietaryTags, setDietaryTags] = useState<string[]>(src?.dietaryTags ?? []);
  const [customDiets, setCustomDiets] = useState(src?.customDiets?.join(", ") ?? "");
  const [addedAllergens, setAddedAllergens] = useState<string[]>(src?.addedAllergens ?? []);
  const [customAllergens, setCustomAllergens] = useState(
    src?.customAllergens?.join(", ") ?? "",
  );
  const [lines, setLines] = useState<LineRow[]>(() => readLineRows(src?.ingredients));
  const [steps, setSteps] = useState<StepRow[]>(() => readSteps(src?.steps).map(toStepRow));
  const [equipment, setEquipment] = useState(src?.equipment?.join(", ") ?? "");
  const [declaredDiets, setDeclaredDiets] = useState<string[]>(src?.declaredDiets ?? []);
  const [profiles, setProfiles] = useState<string[]>(src?.profiles ?? []);
  const [seasonsOverride, setSeasonsOverride] = useState<number[]>(
    src?.seasonsOverride ?? [],
  );
  const [isFeatured, setIsFeatured] = useState(src?.isFeatured ?? false);
  const [status, setStatus] = useState<MealStatus>(src?.status ?? "draft");

  // Réchauffage et conservation : tenus en chaînes pour qu'un champ vidé reste
  // vide au lieu de retomber sur 0, et convertis à l'envoi.
  const [reheat, setReheat] = useState({
    modes: reheatModesOf(src?.reheating),
    temperature: src?.reheating?.temperature?.toString() ?? "",
    minutes: src?.reheating?.minutes?.toString() ?? "",
    note: src?.reheating?.note ?? "",
    container: src?.reheating?.container ?? "",
  });
  const [storage, setStorage] = useState<StorageForm>({
    method: src?.storage?.method ?? "",
    days: src?.storage?.days?.toString() ?? "",
    container: src?.storage?.container ?? "",
    freezable: freezableOf(src?.storage),
    freezerMonths:
      src?.storage?.freezerMonths?.toString() ??
      (freezableOf(src?.storage) === "yes" ? String(DEFAULT_FREEZER_MONTHS) : ""),
    thawing: src?.storage?.thawing ?? "",
  });
  // Après un premier essai d'enregistrement, les erreurs de saisie s'affichent.
  const [tried, setTried] = useState(false);
  // Ce que l'API a refusé, ligne par ligne (index du formulaire).
  const [issues, setIssues] = useState<LineIssues>(NO_ISSUES);

  const saving = create.isPending || update.isPending;
  const error = create.error ?? update.error;

  /**
   * Recettes §4.11, recalculé pendant la saisie : ce que le formulaire sait
   * (nom, lignes, étapes, conservation, réchauffage, photo…) se lit sur les
   * champs ; le reste (allergènes vérifiés, fiches communes incomplètes, régimes)
   * vient de la fiche enregistrée. Plus besoin d'enregistrer pour voir la liste.
   */
  const readiness = liveReadiness(
    {
      name,
      description,
      category,
      portions,
      cookTime,
      imageUrl,
      lines: lines.filter((l) => !lineBlank(l)),
      steps: steps.filter((st) => st.text.trim()),
      storage,
      reheat,
    },
    meal?.readiness,
  );
  const manques = [
    ...readiness.problems.map((m) => ({ ...m, publish: false })),
    ...readiness.toPublish.map((m) => ({ ...m, publish: true })),
  ];

  /**
   * Les lignes que l'API refuserait. Elle rejette le plat entier pour une seule
   * ligne bancale : on ne l'envoie donc pas, et on dit laquelle, plutôt que de
   * laisser l'enregistrement échouer sans raison lisible.
   */
  const lineMessages = lines.map(lineProblem);
  const lignesInvalides = lineMessages.filter(Boolean).length;
  // Une ligne non reliée est permise en brouillon, mais ses allergènes manquent.
  const lignesNonReliees = lines.filter((l) => !lineBlank(l) && !l.catalogIngredientId).length;
  // Le réchauffage s'enregistre dès qu'un mode est coché.
  const reheatIncomplet = Boolean(
    (reheat.minutes.trim() || reheat.temperature.trim() || reheat.note.trim()) &&
      reheat.modes.length === 0,
  );
  const storageMessage = storageProblem(storage);
  const conflict = error instanceof ApiError && error.status === 409 && errorCode(error) === "RECIPE_CONFLICT";

  /** Ce que le formulaire refuse avant d'écrire à l'API (qui reste l'autorité), par carte. */
  function formProblems(): { section: SectionKey; text: string }[] {
    const out: { section: SectionKey; text: string }[] = [];
    const push = (section: SectionKey, text: string) => out.push({ section, text });
    const wholeAtLeast = (v: number | "", min: number) =>
      v === "" || (Number.isInteger(v) && v >= min);
    const csvOf = (s: string) =>
      s
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
    if (!name.trim()) push("general", "Le nom du plat est obligatoire.");
    if (name.trim().length > 255) push("general", "Le nom est limité à 255 caractères.");
    if (description.length > 2000)
      push("general", "La description est limitée à 2 000 caractères.");
    if (!Number.isInteger(prepTime) || prepTime < 1)
      push("traits", "Le temps de préparation : un nombre entier d'au moins 1 minute.");
    if (!wholeAtLeast(portions, 1)) push("traits", "Les portions : un nombre entier d'au moins 1.");
    if (!wholeAtLeast(cookTime, 0)) push("traits", "La cuisson : un nombre entier de minutes.");
    if (!wholeAtLeast(calories, 0)) push("traits", "Les calories : un nombre entier.");
    const free = (section: SectionKey, label: string, s: string, max: number, each: number) => {
      const items = csvOf(s);
      if (items.length > max) push(section, `${label} : ${max} éléments au plus.`);
      if (items.some((x) => x.length > each))
        push(section, `${label} : ${each} caractères au plus par élément.`);
    };
    free("traits", "Autres régimes", customDiets, 10, 40);
    free("allergens", "Autres allergènes", customAllergens, 10, 40);
    free("recipe", "Matériel", equipment, 20, 60);
    if (lignesInvalides > 0)
      push(
        "recipe",
        lignesInvalides === 1
          ? "Une ligne d'ingrédient est à corriger."
          : `${lignesInvalides} lignes d'ingrédient sont à corriger.`,
      );
    if (lines.filter((l) => !lineBlank(l)).length > MAX_LINES)
      push("recipe", `Une recette compte ${MAX_LINES} ingrédients au plus.`);
    if (reheatIncomplet)
      push("conservation", "Le réchauffage ne s'enregistre qu'avec au moins un mode coché.");
    const t = reheat.temperature.trim();
    if (t && !(Number.isInteger(Number(t)) && Number(t) >= 0 && Number(t) <= 300))
      push("conservation", "La température : un nombre entier de 0 à 300 °C.");
    const m = reheat.minutes.trim();
    if (m && !(Number.isInteger(Number(m)) && Number(m) >= 0 && Number(m) <= 600))
      push("conservation", "La durée de réchauffage : un nombre entier de 0 à 600 minutes.");
    if (reheat.note.trim().length > 300)
      push("conservation", "Le conseil de réchauffage est limité à 300 caractères.");
    if (storageMessage) push("conservation", storageMessage);
    return out;
  }
  const tagged = formProblems();
  const problems = tagged.map((p) => p.text);

  /* ── Les cartes repliées : une ligne qui décrit, puis les alertes ─────────── */

  /** Les alertes d'une carte : ce que le formulaire refuse, puis ce que « Prête » demande. */
  const notesOf = (section: SectionKey, extra: SectionNote[] = []): SectionNote[] => [
    ...tagged
      .filter((p) => p.section === section)
      .map((p) => ({ tone: tried ? ("danger" as const) : ("warning" as const), text: p.text })),
    ...extra,
    ...(readiness?.problems ?? [])
      .filter((p) => sectionOfProblem(p) === section)
      .map((p) => ({ tone: "warning" as const, text: `Pour être Prête : ${problemText(p)}` })),
    ...(readiness?.toPublish ?? [])
      .filter((p) => sectionOfProblem(p) === section)
      .map((p) => ({ tone: "warning" as const, text: `Pour publier : ${problemText(p)}` })),
    ...(readiness?.warnings ?? [])
      .filter((p) => sectionOfProblem(p) === section)
      .map((p) => ({ tone: "info" as const, text: `À surveiller : ${problemText(p)}` })),
  ];
  const linesFilled = lines.filter((l) => !lineBlank(l)).length;
  const stepsFilled = steps.filter((s) => s.text.trim()).length;
  const unlinkedNote: SectionNote[] =
    lignesNonReliees > 0
      ? [
          {
            tone: "info",
            text:
              lignesNonReliees === 1
                ? "Une ligne n'est pas reliée à la liste commune."
                : `${lignesNonReliees} lignes ne sont pas reliées à la liste commune.`,
          },
        ]
      : [];
  const draftAllergenList = draftAllergens(lines, addedAllergens);
  const allergenNames = draftAllergenList.firm.map((c) => refLabel(allergens.data, c));
  const csvCount = (s: string) => s.split(",").filter((x) => x.trim()).length;
  const summaries: Record<SectionKey, string> = {
    general:
      [
        name.trim() || "Sans nom",
        COUNTRIES.find((c) => c.code === country)?.label,
        continent ? continentLabel[continent] : null,
        imageUrl.trim() ? "avec photo" : "sans photo",
      ]
        .filter(Boolean)
        .join(" · ") + (description.trim() ? "" : " · sans description"),
    traits: [
      portions ? `${portions} portion${Number(portions) > 1 ? "s" : ""}` : null,
      prepTime ? `${prepTime} min de prépa` : null,
      cookTime !== "" ? `${cookTime} min de cuisson` : "cuisson non précisée",
      difficulty ? difficultyLabel[difficulty] : null,
      category ? refLabel(categories.data, category) : null,
      dietaryTags.length + csvCount(customDiets) > 0
        ? `${dietaryTags.length + csvCount(customDiets)} régime${dietaryTags.length + csvCount(customDiets) > 1 ? "s" : ""}`
        : null,
    ]
      .filter(Boolean)
      .join(" · "),
    allergens:
      allergenNames.length + csvCount(customAllergens) > 0
        ? `${[...allergenNames, ...customAllergens.split(",").map((x) => x.trim()).filter(Boolean)].join(", ")}${draftAllergenList.incomplete ? " (incomplet)" : ""}`
        : draftAllergenList.incomplete
          ? "Aucun allergène d'après le brouillon, mais le calcul est incomplet"
          : linesFilled > 0
            ? "Aucun allergène d'après les ingrédients"
            : "Calculés d'après les ingrédients",
    recipe: [
      `${linesFilled} ingrédient${linesFilled > 1 ? "s" : ""}`,
      `${stepsFilled} étape${stepsFilled > 1 ? "s" : ""}`,
      csvCount(equipment) > 0 ? `matériel : ${equipment.split(",").map((x) => x.trim()).filter(Boolean).join(", ")}` : null,
    ]
      .filter(Boolean)
      .join(" · "),
    classement:
      [
        declaredDiets.length
          ? declaredDiets.map((c) => DECLARED_DIETS.find((d) => d.code === c)?.label ?? c).join(", ")
          : null,
        profiles.length ? profiles.map((c) => refLabel(profileList.data, c)).join(", ") : null,
        seasonsOverride.length
          ? `Vos mois : ${seasonsLine(seasonsOverride)}`
          : meal?.classification
            ? `Saisons : ${seasonsLine(meal.classification.seasonMonths)}`
            : null,
      ]
        .filter(Boolean)
        .join(" · ") || "Calculé à l'enregistrement, rien de déclaré",
    conservation:
      [
        reheat.modes.length
          ? reheat.modes.map((c) => refLabel(reheatModes.data, c)).join(", ")
          : "Aucun mode de réchauffage",
        [reheat.temperature.trim() && `${reheat.temperature.trim()} °C`, reheat.minutes.trim() && `${reheat.minutes.trim()} min`]
          .filter(Boolean)
          .join(", ") || null,
        storage.method
          ? `${STORAGE_METHODS.find((s) => s.code === storage.method)?.label ?? storage.method}${storage.days.trim() ? `, ${storage.days.trim()} j` : ""}`
          : "conservation non précisée",
        storage.freezable === "yes"
          ? `congelable${storage.freezerMonths.trim() ? ` ${storage.freezerMonths.trim()} mois` : ""}`
          : storage.freezable === "no"
            ? "ne se congèle pas"
            : null,
      ]
        .filter(Boolean)
        .join(" · "),
  };
  // Une fiche neuve et vide n'a rien à résumer : sa première carte s'ouvre.
  const blank = !src;

  const toggle = (list: string[], set: (v: string[]) => void, value: string) =>
    set(list.includes(value) ? list.filter((t) => t !== value) : [...list, value]);

  function buildInput(): MealInput {
    const csv = (s: string) =>
      s
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);

    return {
      name: name.trim(),
      prepTime,
      description: description.trim() || null,
      country: country || null,
      continent: continent || null,
      imageUrl: imageUrl.trim() || null,
      portions: portions || null,
      cookTime: cookTime === "" ? null : cookTime,
      calories: calories === "" ? null : calories,
      difficulty: difficulty || null,
      category: category || null,
      dietaryTags,
      customDiets: csv(customDiets),
      // Jamais un code hors des 14 : l'API les refuse, et garde les anciens d'elle-même.
      addedAllergens: addedAllergens.filter((c) => allergens.data.some((a) => a.code === c)),
      customAllergens: csv(customAllergens),
      ingredients: cleanLines(lines),
      steps: cleanSteps(steps),
      equipment: csv(equipment),
      declaredDiets,
      profiles,
      seasonsOverride,
      reheating: cleanReheating(reheat),
      storage: cleanStorage(storage),
      isFeatured,
      status,
    };
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    setIssues(NO_ISSUES);
    if (problems.length > 0) {
      toast.error("Rien n'a été envoyé", problems[0]);
      return;
    }
    const input = buildInput();
    // La version lue : si la fiche a changé depuis (autre onglet), l'API répond 409.
    if (readLockVersion !== undefined) input.lockVersion = readLockVersion;
    // Les lignes vides ne partent pas : l'index de l'API n'est plus celui de l'écran.
    const sent = lines.flatMap((l, i) => (lineBlank(l) ? [] : [i]));
    const refused = (err: unknown, title: string) => {
      setIssues(lineIssuesOf(err, sent));
      toast.error(title, saveErrorMessage(err));
    };

    if (meal) {
      update.mutate(
        { id: meal.id, patch: input },
        {
          onSuccess: (saved) => {
            posthog.capture("meal_updated", {
              content_type: variant,
              status: input.status,
              is_featured: input.isFeatured,
              ingredient_count: input.ingredients?.length ?? 0,
            });
            toast.success(`« ${saved?.name ?? input.name} » enregistré`);
            router.push(backHref);
          },
          onError: (err) => refused(err, "Les modifications n'ont pas été enregistrées"),
        },
      );
    } else {
      create.mutate(input, {
        onSuccess: (saved) => {
          posthog.capture("meal_created", {
            content_type: variant,
            status: input.status,
            is_featured: input.isFeatured,
            ingredient_count: input.ingredients?.length ?? 0,
            step_count: input.steps?.length ?? 0,
            mode: imported ? "import" : "manual",
            source: imported?.source ?? null,
            duration_seconds: Math.round(
              (Date.now() - (imported ? Date.parse(imported.startedAt) : openedAt)) / 1000,
            ),
          });
          toast.success(
            `« ${saved?.name ?? input.name} » créé`,
            status === "draft"
              ? "En brouillon : rien n'est proposé tant qu'il n'est pas publié."
              : undefined,
          );
          router.push(backHref);
        },
        onError: (err) => refused(err, `${capitalize(noun)} n'a pas été créé`),
      });
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 text-xs text-ink-mid hover:text-navy"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        {isRecette ? "Toutes les recettes" : "Tous les plats"}
      </Link>

      <div
        className="relative overflow-hidden rounded-3xl bg-navy p-6 text-white lg:p-7"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-terra/25 blur-3xl"
        />
        <p className="relative text-xs uppercase tracking-[0.2em] text-terra-soft">
          {isRecette ? "Carte des recettes" : "Catalogue de plats"}
        </p>
        <h2 className="relative mt-1.5 font-display text-2xl font-bold lg:text-3xl">
          {isEdit
            ? `Modifier ${noun}`
            : isRecette
              ? "Ajouter une recette"
              : "Nouveau plat"}
        </h2>
        <p className="relative mt-1 text-sm text-white/65">
          Le nom et le temps de préparation suffisent pour enregistrer. Le reste
          se complète à tout moment.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Colonne principale */}
        <div className="space-y-6 lg:col-span-2">
          <SectionCard
            title="Informations générales"
            summary={summaries.general}
            notes={notesOf("general")}
            defaultOpen={blank}
          >
            <Field label="Nom du plat" required>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Poulet rôti aux herbes de Provence"
                className="input-base"
              />
            </Field>
            <Field label="Description" hint="Lue par le client sur la carte.">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Ingrédients principaux, préparation, particularités…"
                className="input-base resize-y"
              />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="Pays d'origine"
                hint="Colore la carte culinaire du client."
              >
                <select
                  value={country}
                  onChange={(e) => {
                    setCountry(e.target.value);
                    // Le pays donne sa région culinaire.
                    const region = regionOf(e.target.value);
                    if (region) setContinent(region);
                  }}
                  className="input-base"
                >
                  <option value="">À renseigner</option>
                  {/* Une région choisie filtre les pays (le pays déjà choisi reste listé). */}
                  {COUNTRIES.filter(
                    (c) => !continent || c.region === continent || c.code === country,
                  ).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Région culinaire">
                <select
                  value={continent}
                  onChange={(e) => {
                    const next = e.target.value as Continent | "";
                    setContinent(next);
                    // Un pays d'une autre région ne va plus avec : on le retire.
                    const region = regionOf(country);
                    if (next && region && region !== next) setCountry("");
                  }}
                  className="input-base"
                >
                  <option value="">À renseigner</option>
                  {CONTINENTS_BY_NAME.map((c) => (
                    <option key={c} value={c}>
                      {continentLabel[c]}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Photo du plat">
              <PhotoField
                mealId={meal?.id}
                value={imageUrl}
                onChange={setImageUrl}
              />
            </Field>
          </SectionCard>

          <SectionCard
            title="Caractéristiques"
            summary={summaries.traits}
            notes={notesOf("traits")}
          >
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Field label="Portions">
                <input
                  type="number"
                  min={1}
                  value={portions}
                  onChange={(e) => setPortions(Number(e.target.value))}
                  className="input-base"
                />
              </Field>
              <Field label="Prépa (min)" required>
                <input
                  type="number"
                  min={1}
                  required
                  value={prepTime}
                  onChange={(e) => setPrepTime(Number(e.target.value))}
                  className="input-base"
                />
              </Field>
              <Field label="Cuisson (min)">
                <input
                  type="number"
                  min={0}
                  value={cookTime}
                  onChange={(e) =>
                    setCookTime(e.target.value === "" ? "" : Number(e.target.value))
                  }
                  className="input-base"
                />
              </Field>
              <Field label="Calories">
                <input
                  type="number"
                  min={0}
                  value={calories}
                  onChange={(e) =>
                    setCalories(e.target.value === "" ? "" : Number(e.target.value))
                  }
                  className="input-base"
                />
              </Field>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Difficulté">
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty | "")}
                  className="input-base"
                >
                  <option value="">Non précisée</option>
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>
                      {difficultyLabel[d]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Place dans le repas">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as DishCategory | "")}
                  className="input-base"
                >
                  <option value="">Non précisée</option>
                  {categories.data.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="Régimes">
              <ChipGroup
                options={diets.data}
                selected={dietaryTags}
                onToggle={(v) => toggle(dietaryTags, setDietaryTags, v)}
                tone="teal"
              />
            </Field>
            <Field
              label="Autres régimes"
              hint="Hors liste de référence, séparés par des virgules."
            >
              <input
                value={customDiets}
                onChange={(e) => setCustomDiets(e.target.value)}
                placeholder="sans porc, faible en sel"
                className="input-base"
              />
            </Field>
          </SectionCard>

          <SectionCard
            title="Allergènes"
            summary={summaries.allergens}
            notes={notesOf("allergens", unlinkedNote)}
          >
            <div>
              <p className="text-[13px] leading-relaxed text-ink-soft">
                Les 14 allergènes à déclaration obligatoire se calculent des
                ingrédients reliés à la liste commune. Vous ajoutez à la main
                ceux que le calcul ne peut pas voir. Un batch cooker qui adopte
                ce plat hérite de cette déclaration : elle doit être juste.
              </p>
            </div>

            <AllergenPanel
              meal={meal}
              catalog={allergens.data}
              added={addedAllergens}
              onToggle={(code) => toggle(addedAllergens, setAddedAllergens, code)}
              unlinked={lignesNonReliees}
              draft={draftAllergens(lines, addedAllergens)}
              custom={customAllergens}
              onCustom={setCustomAllergens}
            />
          </SectionCard>

          <SectionCard
            title="Recette"
            summary={summaries.recipe}
            notes={notesOf("recipe", unlinkedNote)}
          >
            <div>
              <p className="text-[13px] leading-relaxed text-ink-soft">
                Les listes de courses se calculent depuis les ingrédients, pour
                le nombre de portions indiqué plus haut, et se groupent par
                rayon (celui de la liste commune). Seuls les ingrédients communs
                se relient : jamais celui, privé, d&apos;un batch cooker.
              </p>
            </div>

            <IngredientRows
              value={lines}
              onChange={(v) => {
                // Les repères de l'API sont des index : ils ne valent plus une fois les lignes changées.
                setLines(v);
                setIssues(NO_ISSUES);
              }}
              messages={lineMessages}
              showMessages={tried}
              issues={issues}
            />
            {lignesNonReliees > 0 && (
              <p className="flex items-start gap-2 rounded-md bg-cream-soft px-3.5 py-2.5 text-[12px] leading-relaxed text-[#8A6212]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                {lignesNonReliees === 1
                  ? "Une ligne n'est pas reliée à la liste commune."
                  : `${lignesNonReliees} lignes ne sont pas reliées à la liste commune.`}{" "}
                C&apos;est permis en brouillon, mais les allergènes ne peuvent pas être complets, donc
                vérifiés, tant que toutes ne le sont pas.
              </p>
            )}
            <StepRows value={steps} onChange={setSteps} />
            <Field
              label="Matériel (facultatif)"
              hint="Séparé par des virgules. Jamais contrôlé : un mémo pour le cuisinier."
            >
              <input
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
                placeholder="Cocotte en fonte, mixeur plongeant"
                className="input-base"
              />
            </Field>
          </SectionCard>

          {/* ── Classement (§4.8) ─────────────────────────────────────────── */}
          <SectionCard
            title="Classement"
            aside={
              <InfoPopover label="Comment le classement est-il établi ?">
                Les régimes et les saisons se calculent d&apos;après la liste commune
                d&apos;ingrédients, dès que chaque ligne y est reliée. Halal et casher
                se déclarent. Les saisons calculées peuvent être remplacées par vos
                mois. Rien ici n&apos;empêche de publier.
              </InfoPopover>
            }
            summary={summaries.classement}
            notes={notesOf("classement")}
          >
            <div>
              <p className="field-label">Régimes calculés</p>
              {!meal ? (
                <p className="text-[13px] text-ink-soft">Calculés à l&apos;enregistrement.</p>
              ) : !meal.classification ? (
                <p className="text-[13px] text-ink-mid">
                  Non calculé : reliez chaque ingrédient à la liste commune (choisissez-le
                  dans les suggestions).
                </p>
              ) : meal.classification.diets.length === 0 ? (
                <p className="text-[13px] text-ink-mid">Aucun régime commun à tous les ingrédients.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {meal.classification.diets.map((c) => (
                    <span key={c} className="chip-teal">
                      {refLabel(computedDiets.data, c)}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div>
              <p className="field-label">Régimes déclarés</p>
              <div className="flex flex-wrap gap-1.5">
                {DECLARED_DIETS.map((d) => {
                  const on = declaredDiets.includes(d.code);
                  return (
                    <button
                      key={d.code}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(declaredDiets, setDeclaredDiets, d.code)}
                      className={cn(on ? "chip-teal" : "chip-muted", "cursor-pointer")}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="field-label">Profils</p>
              <div className="flex flex-wrap gap-1.5">
                {profileList.data.map((p) => {
                  const on = profiles.includes(p.code);
                  return (
                    <button
                      key={p.code}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(profiles, setProfiles, p.code)}
                      className={cn(on ? "chip-teal" : "chip-muted", "cursor-pointer")}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="field-label">Saisons</p>
              <p className="mb-2 text-[12px] text-ink-mid">
                {seasonsOverride.length
                  ? `Vos mois : ${seasonsLine(seasonsOverride)}`
                  : meal?.classification
                    ? `Calculées : ${seasonsLine(meal.classification.seasonMonths)}`
                    : "Non calculées pour l'instant."}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {MONTHS.map((m, i) => {
                  const on = seasonsOverride.includes(i + 1);
                  return (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        setSeasonsOverride(
                          on
                            ? seasonsOverride.filter((x) => x !== i + 1)
                            : [...seasonsOverride, i + 1].sort((a, b) => a - b),
                        )
                      }
                      className={cn(on ? "chip-teal" : "chip-muted", "cursor-pointer")}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
              {seasonsOverride.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSeasonsOverride([])}
                  className="mt-2 text-xs text-ink-mid underline underline-offset-2"
                >
                  Revenir aux saisons calculées
                </button>
              )}
            </div>
          </SectionCard>

          {/* ── Ce que le client lit plusieurs jours après la session ─────── */}
          <SectionCard
            title="Réchauffage et conservation"
            summary={summaries.conservation}
            notes={notesOf("conservation")}
          >
            <div>
              <p className="text-[13px] leading-relaxed text-ink-soft">
                Ce que le client retrouve dans son espace quand il ouvre sa
                boîte, et ce qu&apos;un batch cooker hérite s&apos;il adopte ce
                plat.
              </p>
            </div>

            <div>
              <p className="field-label flex items-center gap-1">
                Se réchauffe au
                <InfoPopover label="Changer le réchauffage crée-t-il une version ?">
                  Non. Les modes et les consignes s&apos;appliquent dès
                  l&apos;enregistrement, sans nouvelle version et sans nouvelle
                  vérification des allergènes. La liste des modes se règle dans
                  Paramètres.
                </InfoPopover>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {reheatModes.data.map((m) => {
                  const on = reheat.modes.includes(m.code);
                  return (
                    <button
                      key={m.code}
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        setReheat((r) => ({
                          ...r,
                          modes: on ? r.modes.filter((x) => x !== m.code) : [...r.modes, m.code],
                        }))
                      }
                      className={cn(on ? "chip-teal" : "chip-muted", "cursor-pointer")}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Field label="Contenant conseillé">
                <input
                  value={reheat.container}
                  onChange={(e) => setReheat((r) => ({ ...r, container: e.target.value }))}
                  placeholder="Plat en verre"
                  className="input-base"
                />
              </Field>
              <Field label="Température (°C)">
                <input
                  type="number"
                  min={0}
                  value={reheat.temperature}
                  onChange={(e) =>
                    setReheat((r) => ({ ...r, temperature: e.target.value }))
                  }
                  placeholder="160"
                  className="input-base"
                />
              </Field>
              <Field label="Durée (min)">
                <input
                  type="number"
                  min={0}
                  value={reheat.minutes}
                  onChange={(e) => setReheat((r) => ({ ...r, minutes: e.target.value }))}
                  placeholder="15"
                  className="input-base"
                />
              </Field>
              <Field label="Conserver au">
                <select
                  value={storage.method}
                  onChange={(e) => setStorage((s) => ({ ...s, method: e.target.value }))}
                  className="input-base"
                >
                  <option value="">Non précisé</option>
                  {STORAGE_METHODS.map((m) => (
                    <option key={m.code} value={m.code}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label="Jours de conservation" required={Boolean(storage.method)}>
                <input
                  type="number"
                  min={0}
                  value={storage.days}
                  onChange={(e) => setStorage((s) => ({ ...s, days: e.target.value }))}
                  placeholder="3"
                  aria-invalid={
                    (Boolean(storage.method) && !storage.days.trim()) || undefined
                  }
                  className="input-base"
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Contenant">
                  <input
                    value={storage.container}
                    onChange={(e) =>
                      setStorage((s) => ({ ...s, container: e.target.value }))
                    }
                    placeholder="Boîte hermétique"
                    className="input-base"
                  />
                </Field>
              </div>
            </div>

            <fieldset>
              <legend className="field-label">Congelable</legend>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["yes", "Oui"],
                    ["no", "Non"],
                    ["", "Pas encore répondu"],
                  ] as [Freezable, string][]
                ).map(([v, label]) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={storage.freezable === v}
                    onClick={() =>
                      setStorage((s) => ({
                        ...s,
                        freezable: v,
                        // Oui : 3 mois proposés d'office, modifiables.
                        freezerMonths:
                          v === "yes" && !s.freezerMonths.trim()
                            ? String(DEFAULT_FREEZER_MONTHS)
                            : s.freezerMonths,
                      }))
                    }
                    className={cn(
                      storage.freezable === v ? "chip-teal" : "chip-muted",
                      "cursor-pointer",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                La réponse fait partie de la conservation (lieu et jours). Une recette écrite
                avant garde « pas encore répondu » : rien n&apos;est envoyé tant que vous
                n&apos;y répondez pas. Pour être Prête, la fiche doit y répondre.
              </p>
            </fieldset>
            {storage.freezable === "yes" && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Field label="Mois au congélateur" hint="De 1 à 24.">
                  <input
                    type="number"
                    min={1}
                    max={24}
                    step={1}
                    value={storage.freezerMonths}
                    onChange={(e) => setStorage((s) => ({ ...s, freezerMonths: e.target.value }))}
                    placeholder="3"
                    className="input-base"
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Décongélation" hint="300 caractères au plus.">
                    <input
                      value={storage.thawing}
                      maxLength={300}
                      onChange={(e) => setStorage((s) => ({ ...s, thawing: e.target.value }))}
                      placeholder="Une nuit au réfrigérateur."
                      className="input-base"
                    />
                  </Field>
                </div>
              </div>
            )}

            <Field
              label="Conseil de réchauffage"
              hint="Une phrase, celle qu'un cuisinier dirait de vive voix. Obligatoire pour que la fiche soit Prête (300 caractères au plus)."
            >
              <input
                value={reheat.note}
                maxLength={300}
                onChange={(e) => setReheat((r) => ({ ...r, note: e.target.value }))}
                placeholder="Ajouter une cuillère de bouillon pour éviter le dessèchement."
                className="input-base"
              />
            </Field>

            {(reheatIncomplet || storageMessage) && (
              <p
                role={tried ? "alert" : undefined}
                className="flex items-start gap-2 rounded-md bg-cream-soft px-3.5 py-2.5 text-[12px] leading-relaxed text-[#8A6212]"
              >
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                {[
                  reheatIncomplet && "Le réchauffage ne s'enregistre qu'avec au moins un mode coché.",
                  storageMessage,
                ]
                  .filter(Boolean)
                  .join(" ")}
              </p>
            )}
          </SectionCard>
        </div>

        {/* Publication */}
        <aside className="space-y-6">
          <section className="card space-y-4 p-6">
            <h3 className="font-display text-base font-bold text-navy">Publication</h3>
            <Field label="Statut">
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                      s === status
                        ? "bg-navy text-white"
                        : "bg-cream-soft text-ink-mid hover:bg-cream-deep",
                    )}
                  >
                    {catalogLabel[s]}
                  </button>
                ))}
              </div>
            </Field>
            <p className="text-[12px] leading-relaxed text-ink-soft">
              {status === "published"
                ? "Publié, ce plat peut entrer dans une semaine de menu ou être proposé à un batch cooker."
                : status === "draft"
                  ? "Un brouillon n'est vu par personne d'autre que la console."
                  : "Archivé, il n'est plus proposé mais reste lisible dans l'historique."}
            </p>

            <button
              type="button"
              onClick={() => setIsFeatured((v) => !v)}
              aria-pressed={isFeatured}
              className={cn(
                "flex w-full items-center justify-between rounded-md border px-3.5 py-3 text-sm font-semibold transition-colors",
                isFeatured
                  ? "border-terra/40 bg-terra/10 text-terra-deep"
                  : "border-[rgba(0,35,75,0.12)] text-ink-mid hover:border-terra/40",
              )}
            >
              <span className="flex items-center gap-2">
                <Flame className="h-4 w-4" aria-hidden />
                Mettre en vedette
              </span>
              <span
                aria-hidden
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-full border",
                  isFeatured ? "border-terra bg-terra text-white" : "border-ink-soft/40",
                )}
              >
                {isFeatured && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
            </button>
          </section>

            <section className="card p-5" aria-live="polite">
              <p className="flex items-center gap-1 text-[13px] font-semibold text-navy">
                {readiness.ready ? "Fiche Prête" : "Fiche pas encore Prête"}
                {meal?.recipeVersion != null && (
                  <span className="font-normal text-ink-soft">· version {meal.recipeVersion}</span>
                )}
                <InfoPopover label="Que veut dire « Prête » ?">
                  Tout ce qui sert à cuisiner et à faire les courses est rempli, et les
                  allergènes sont vérifiés. Pour une recette de la maison,
                  l&apos;enregistrement vaut vérification dès que chaque ingrédient est relié à
                  la liste commune. L&apos;origine et le matériel ne sont jamais demandés.
                </InfoPopover>
              </p>
              {manques.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {manques.map((m) => (
                    <li
                      key={`${m.code}-${m.field}`}
                      className="flex items-start gap-2 text-[12px] leading-relaxed text-[#8A6212]"
                    >
                      <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" />
                      {m.publish ? `pour publier : ${problemText(m)}` : problemText(m)}
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-2 text-[12px] leading-relaxed text-ink-soft">
                {meal?.allergensVerifiedAt
                  ? `Allergènes vérifiés le ${new Date(meal.allergensVerifiedAt).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })}.`
                  : "Allergènes non vérifiés : le plat ne peut pas être réservé tant que chaque ingrédient n'est pas relié à la liste commune."}{" "}
                Mis à jour pendant la saisie.
              </p>
            </section>

          {tried && problems.length > 0 && (
            <div
              role="alert"
              className="rounded-md bg-danger-soft p-3.5 text-[13px] leading-relaxed text-danger"
            >
              <p className="flex items-start gap-2 font-semibold">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />À corriger avant
                d&apos;enregistrer
              </p>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-9">
                {problems.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          )}

          {error != null && (
            <div
              role="alert"
              className="rounded-md bg-danger-soft p-3.5 text-[13px] leading-relaxed text-danger"
            >
              <p className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                {saveErrorMessage(error)}
              </p>
              {conflict && (
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="btn btn-sm mt-2.5 border border-danger/40 text-danger hover:bg-danger/10"
                >
                  Recharger la recette
                </button>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <button
              type="submit"
              disabled={saving || !name.trim() || conflict}
              className="btn btn-primary w-full"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Enregistrement…
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" aria-hidden />
                  {isEdit ? "Enregistrer les modifications" : `Créer ${noun}`}
                </>
              )}
            </button>
            <Link href={backHref} className="btn btn-ghost w-full">
              Annuler
            </Link>
          </div>
        </aside>
      </div>
    </form>
  );
}
