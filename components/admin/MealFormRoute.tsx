"use client";

import FormSkeleton from "@/components/admin/FormSkeleton";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { AlertTriangle, RotateCw } from "lucide-react";
import MealForm from "@/components/admin/MealForm";
import MealImportPanel, {
  draftToMeal,
  ImportReviewNote,
} from "@/components/admin/MealImportPanel";
import type { ImportDraft } from "@/lib/api/recipe-imports";
import { useMeal } from "@/lib/api/catalog";
import { ApiError } from "@/lib/api/client";
import { adminErrorMessage } from "@/lib/api/errors";

/**
 * Écrire ou modifier un plat, selon `?id=`. Le plat est relu à
 * l'arrivée, pour partir de la version courante.
 */
export default function MealFormRoute({
  variant,
  backHref,
  backLabel,
}: {
  variant: "menu" | "recette";
  backHref: string;
  backLabel: string;
}) {
  const id = useSearchParams().get("id");
  // Le formulaire fige la fiche qu'on lui donne : on la relit à l'arrivée, pour
  // que sa version (`lockVersion`) soit celle d'aujourd'hui et non celle du cache.
  const query = useMeal(id, { refetchOnMount: "always" });
  // Supprimé, passé à un batch cooker, ou adresse abîmée : il n'y a rien à modifier ici.
  const absent = query.error instanceof ApiError && [400, 403, 404].includes(query.error.status);

  if (!id) return <NewMeal variant={variant} backHref={backHref} />;

  if (query.isPending || (query.isFetching && !query.isFetchedAfterMount && !query.isError)) {
    return <FormSkeleton />;
  }

  // Une relecture en arrière-plan qui échoue ne remplace pas une fiche ouverte : la
  // version lue reste celle du formulaire, et l'API répond 409 si elle a vieilli.
  if (query.isError && !absent && !query.data) {
    return (
      <section className="card p-6">
        <p className="flex items-start gap-2 text-sm text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {adminErrorMessage(query.error)}
        </p>
        <button onClick={() => query.refetch()} className="btn btn-outline btn-sm mt-4">
          <RotateCw className="h-3 w-3" aria-hidden /> Réessayer
        </button>
      </section>
    );
  }

  if (absent || !query.data) {
    return (
      <section className="card mx-auto max-w-lg p-6 text-center">
        <p className="font-display text-lg font-bold text-navy">
          Ce plat n&apos;existe plus
        </p>
        <p className="mt-1.5 text-sm text-ink-mid">
          Il a peut-être été supprimé depuis un autre onglet.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button onClick={() => query.refetch()} className="btn btn-outline btn-sm">
            <RotateCw className="h-3 w-3" aria-hidden /> Recharger
          </button>
          <Link href={backHref} className="btn btn-primary btn-sm">
            {backLabel}
          </Link>
        </div>
      </section>
    );
  }

  return <MealForm meal={query.data} variant={variant} backHref={backHref} />;
}

/**
 * Création, avec l'import par IA au-dessus : un brouillon importé remplit le
 * formulaire (remonté à neuf), que l'admin relit avant de créer.
 */
function NewMeal({ variant, backHref }: { variant: "menu" | "recette"; backHref: string }) {
  const [imported, setImported] = useState<{
    n: number;
    draft: ImportDraft;
    warnings: string[];
    origin: { source: string; startedAt: string };
  } | null>(null);
  const [showNote, setShowNote] = useState(true);
  const ouvrirImport = useSearchParams().get("import") === "1";
  const onDraft = useCallback(
    (draft: ImportDraft, warnings: string[], origin: { source: string; startedAt: string }) => {
      setImported((prev) => ({ n: (prev?.n ?? 0) + 1, draft, warnings, origin }));
      setShowNote(true);
    },
    [],
  );
  return (
    <div className="space-y-4">
      <MealImportPanel onDraft={onDraft} ouvert={ouvrirImport} />
      {imported && showNote && (
        <ImportReviewNote
          draft={imported.draft}
          warnings={imported.warnings}
          onDismiss={() => setShowNote(false)}
        />
      )}
      <MealForm
        key={imported?.n ?? 0}
        prefill={imported ? draftToMeal(imported.draft) : undefined}
        imported={imported ? imported.origin : undefined}
        variant={variant}
        backHref={backHref}
      />
    </div>
  );
}
