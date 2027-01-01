"use client";

import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { useState } from "react";
import {
  AlertTriangle,
  Bell,
  Check,
  ArrowDown,
  ArrowUp,
  Flame,
  ShoppingBasket,
  Tags,
  Loader2,
  Save,
} from "lucide-react";
import InfoPopover from "@/components/ui/InfoPopover";
import {
  useAisleSetting,
  useRecipeProfileSetting,
  useReheatModeSetting,
  useSetAisles,
  useSetRecipeProfiles,
  useSetReheatModes,
} from "@/lib/api/admin";
import { adminErrorMessage } from "@/lib/api/errors";
import { Section } from "./Formulaire";

/** « Micro-ondes » → `micro-ondes` : le code que l'API accepte, tiré du libellé. */
const codeDe = (label: string) =>
  label
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

/**
 * Les modes de réchauffage (module Recettes §4.6) : `/admin/settings/reheat-modes`.
 * Le batch cooker les coche sur sa fiche ; le code reste, le libellé se renomme.
 */
export function ModesRechauffage() {
  const liste = useReheatModeSetting();
  const save = useSetReheatModes();
  return (
    <ListeReglable
      title="Modes de réchauffage"
      Icon={Flame}
      intro="Ce que le batch cooker coche sur sa fiche, dans cet ordre."
      popoverLabel="Que change cette liste ?"
      popover="Renommer un mode change son libellé partout. En retirer un ne touche pas les fiches qui le portent : elles le gardent jusqu'à leur prochain enregistrement, où il faudra en choisir un autre. Aucune recette ne change de version pour autant."
      placeholder="Nouveau mode (ex. Air fryer)"
      items={liste.data?.modes}
      isPending={liste.isPending}
      error={liste.isLoadingError ? liste.error : null}
      save={save}
    />
  );
}

/**
 * Les rayons des listes de courses (§5.4) : `/admin/settings/aisles`.
 * L'ordre de la liste est l'ordre de la liste de courses, celui du parcours en
 * magasin : on le règle avec les flèches.
 */
export function RayonsCourses() {
  const liste = useAisleSetting();
  const save = useSetAisles();
  return (
    <ListeReglable
      title="Rayons des courses"
      Icon={ShoppingBasket}
      intro="L'ordre de cette liste est l'ordre des listes de courses : celui du parcours en magasin. 30 rayons au plus."
      popoverLabel="Que change cette liste ?"
      popover="Renommer un rayon change son libellé partout. Changer l'ordre change l'ordre des listes de courses. En retirer un ne touche pas les ingrédients qui le portent : ils le gardent, et leur rayon s'affiche tel quel dans les listes jusqu'à ce que vous le remplaciez dans la liste commune."
      placeholder="Nouveau rayon (ex. Produits bio)"
      itemLabel="rayon"
      max={30}
      reorderable
      items={liste.data?.aisles}
      isPending={liste.isPending}
      error={liste.isLoadingError ? liste.error : null}
      save={save}
    />
  );
}

/** Les profils d'une recette (§4.8) : `/admin/settings/recipe-profiles`. */
export function ProfilsRecette() {
  const liste = useRecipeProfileSetting();
  const save = useSetRecipeProfiles();
  return (
    <ListeReglable
      title="Profils de recette"
      Icon={Tags}
      intro="Ce qui aide un client à trouver un plat : adapté aux enfants, sportif…"
      popoverLabel="Que change cette liste ?"
      popover="Renommer un profil change son libellé partout, vitrine comprise. En retirer un ne touche pas les fiches qui le portent : elles le gardent jusqu'à leur prochain enregistrement."
      placeholder="Nouveau profil (ex. Sans cuisson)"
      items={liste.data?.profiles}
      isPending={liste.isPending}
      error={liste.isLoadingError ? liste.error : null}
      save={save}
    />
  );
}

/** Une liste qu'un admin règle : un code stable, un libellé qui se renomme. */
function ListeReglable({
  title,
  Icon,
  intro,
  popoverLabel,
  popover,
  placeholder,
  itemLabel = "mode",
  max,
  reorderable = false,
  items,
  isPending,
  error,
  save,
}: {
  title: string;
  Icon: typeof Bell;
  intro: string;
  popoverLabel: string;
  popover: string;
  placeholder: string;
  /** Le nom d'un élément, pour les libellés d'accessibilité. */
  itemLabel?: string;
  /** Nombre maximal d'éléments que l'API accepte. */
  max?: number;
  /** Flèches pour changer l'ordre : l'ordre de la liste compte. */
  reorderable?: boolean;
  items: { code: string; label: string }[] | undefined;
  isPending: boolean;
  error: unknown;
  save: {
    mutate: (
      items: { code: string; label: string }[],
      options: { onSuccess: () => void },
    ) => void;
    isPending: boolean;
    isSuccess: boolean;
    isError: boolean;
    error: unknown;
  };
}) {
  const [brouillon, setBrouillon] = useState<{ code: string; label: string }[] | null>(null);
  const [nouveau, setNouveau] = useState("");
  const modes = brouillon ?? items;
  const incomplet = !modes || modes.length === 0 || modes.some((m) => !m.label.trim());
  const liste = { isPending, isError: error != null, error };

  const plein = max != null && (modes?.length ?? 0) >= max;

  function deplacer(i: number, by: -1 | 1) {
    if (!modes) return;
    const suivant = [...modes];
    [suivant[i], suivant[i + by]] = [suivant[i + by], suivant[i]];
    setBrouillon(suivant);
  }

  function ajouter() {
    if (!modes || plein) return;
    const label = nouveau.trim();
    const base = codeDe(label);
    if (!label || !base) return;
    let code = base;
    // L'API borne le code à 40 caractères : le suffixe se compte dedans.
    for (let n = 2; modes.some((m) => m.code === code); n++) {
      const suffixe = `-${n}`;
      code = `${base.slice(0, 40 - suffixe.length).replace(/-$/, "")}${suffixe}`;
    }
    setBrouillon([...modes, { code, label }]);
    setNouveau("");
  }

  return (
    <Section title={title} eyebrow="Recettes" Icon={Icon}>
      <p className="flex items-center gap-1 text-xs text-ink-mid">
        {intro}
        <InfoPopover label={popoverLabel}>{popover}</InfoPopover>
      </p>

      {liste.isPending ? (
        <SkeletonGroup>
          <Skeleton className="h-24 rounded-xl" />
        </SkeletonGroup>
      ) : liste.isError || !modes ? (
        <p role="alert" className="flex items-start gap-1.5 text-[12px] text-danger">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {adminErrorMessage(liste.error)}
        </p>
      ) : (
        <ul className="space-y-2">
          {modes.map((m, i) => (
            <li key={m.code} className="flex items-center gap-2">
              <input
                value={m.label}
                maxLength={60}
                onChange={(e) =>
                  setBrouillon(modes.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))
                }
                aria-label={`Libellé du ${itemLabel} ${m.code}`}
                aria-invalid={!m.label.trim()}
                className="input-base flex-1"
              />
              <span className="w-32 shrink-0 truncate font-mono text-xs text-ink-soft">
                {m.code}
              </span>
              {reorderable && (
                <>
                  <button
                    type="button"
                    onClick={() => deplacer(i, -1)}
                    disabled={i === 0}
                    aria-label={`Monter le ${itemLabel} ${m.code}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-soft hover:bg-cream-soft disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => deplacer(i, 1)}
                    disabled={i === modes.length - 1}
                    aria-label={`Descendre le ${itemLabel} ${m.code}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-soft hover:bg-cream-soft disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setBrouillon(modes.filter((_, j) => j !== i))}
                disabled={modes.length === 1}
                className="btn btn-sm btn-outline"
              >
                Retirer
              </button>
            </li>
          ))}
          <li className="flex items-center gap-2">
            <input
              value={nouveau}
              maxLength={60}
              onChange={(e) => setNouveau(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  ajouter();
                }
              }}
              placeholder={placeholder}
              disabled={plein}
              className="input-base flex-1"
            />
            <button
              type="button"
              onClick={ajouter}
              disabled={plein}
              className="btn btn-sm btn-outline"
            >
              Ajouter
            </button>
          </li>
        </ul>
      )}
      {plein && (
        <p className="text-[12px] text-ink-soft">
          La liste est pleine ({max} {itemLabel}s au plus).
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() =>
            brouillon && save.mutate(brouillon, { onSuccess: () => setBrouillon(null) })
          }
          disabled={!brouillon || incomplet || save.isPending}
          className="btn btn-primary"
        >
          {save.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Save className="h-4 w-4" aria-hidden />
          )}
          Enregistrer la liste
        </button>
        {save.isSuccess && !brouillon && (
          <span className="flex items-center gap-1.5 text-[12px] text-success">
            <Check className="h-3.5 w-3.5" aria-hidden /> Liste enregistrée.
          </span>
        )}
        {save.isError && (
          <span role="alert" className="text-[12px] text-danger">
            {adminErrorMessage(save.error)}
          </span>
        )}
      </div>
    </Section>
  );
}
