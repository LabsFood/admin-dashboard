"use client";

import { useState } from "react";
import { Archive, Loader2, Trash2, UtensilsCrossed } from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { ActionGroupee, BarreSelection, BilanRefus, Case } from "@/components/ui/Selection";
import { useToast } from "@/components/ui/Toaster";
import { useCatalogBatch } from "@/lib/api/catalog";
import { ApiError } from "@/lib/api/client";
import { adminErrorMessage } from "@/lib/api/errors";
import { compte } from "@/lib/lot";

/** Un plat ou un menu, tel que les actions groupées le voient. */
export type Ligne = { id: string; nom: string };
type Geste = "supprimer" | "archiver";

/** La petite photo d'une ligne, ou l'icône quand il n'y en a pas. */
export function Vignette({ src }: { src: string | null | undefined }) {
  return src ? (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img src={src} alt="" className="h-10 w-10 shrink-0 rounded-md object-cover" />
  ) : (
    <span
      aria-hidden
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-cream-deep text-ink-soft"
    >
      <UtensilsCrossed className="h-4 w-4" />
    </span>
  );
}

/** La case d'une carte, posée sur le coin : elle se coche sans ouvrir la fiche. */
export function CaseCarte(props: React.ComponentProps<typeof Case>) {
  return (
    <span className="absolute left-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-md bg-paper">
      <Case {...props} />
    </span>
  );
}

/**
 * Archiver ou supprimer plusieurs plats, ou plusieurs menus. L'API refuse
 * d'effacer un plat déjà commandé : le bilan le dit et propose de l'archiver.
 */
export function CatalogBatchActions({
  genre,
  nom,
  lignes,
  archivables,
  onVider,
}: {
  genre: "meals" | "menus";
  nom: { un: string; plusieurs: string };
  lignes: Ligne[];
  archivables: Ligne[];
  onVider: () => void;
}) {
  const toast = useToast();
  const lot = useCatalogBatch(genre);
  const [dialogue, setDialogue] = useState<Geste | null>(null);
  const [bilan, setBilan] = useState<{
    titre: string;
    refus: (Ligne & { raison: string; archivable: boolean })[];
  } | null>(null);

  const raison = (erreur: unknown, geste: Geste) =>
    erreur instanceof ApiError && erreur.status === 409
      ? geste === "supprimer" && genre === "meals"
        ? "déjà commandé ou réservé à un batch cooker"
        : "réservé à un batch cooker : retirez l'offre d'abord"
      : adminErrorMessage(erreur);

  function agir(cibles: Ligne[], geste: Geste) {
    lot.mutate(
      { items: cibles, geste },
      {
        onSuccess: ({ faits, refus }) => {
          setDialogue(null);
          onVider();
          const n = faits.length;
          const fait = `${compte(n, nom.un, nom.plusieurs)} ${geste === "supprimer" ? "supprimé" : "archivé"}${n > 1 ? "s" : ""}`;
          if (refus.length === 0) {
            setBilan(null);
            toast.success(fait);
            return;
          }
          setBilan({
            titre: `${fait}, ${refus.length} refusé${refus.length > 1 ? "s" : ""}`,
            refus: refus.map(({ item, erreur }) => ({
              ...item,
              raison: raison(erreur, geste),
              archivable:
                geste === "supprimer" && erreur instanceof ApiError && erreur.status === 409,
            })),
          });
        },
      },
    );
  }

  const aArchiver = (bilan?.refus ?? []).filter((x) => x.archivable);
  const cibles = dialogue === "archiver" ? archivables : lignes;
  const ces = compte(cibles.length, nom.un, nom.plusieurs);

  return (
    <>
      {bilan && (
        <BilanRefus titre={bilan.titre} refus={bilan.refus} onFermer={() => setBilan(null)}>
          {aArchiver.length > 0 && (
            <button
              type="button"
              onClick={() =>
                agir(
                  aArchiver.map((x) => ({ id: x.id, nom: x.nom })),
                  "archiver",
                )
              }
              disabled={lot.isPending}
              className="btn btn-outline btn-sm"
            >
              {lot.isPending ? (
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
              ) : (
                <Archive className="h-3 w-3" aria-hidden />
              )}
              Archiver à la place ({aArchiver.length})
            </button>
          )}
        </BilanRefus>
      )}

      {lignes.length > 0 && (
        <BarreSelection
          texte={`${compte(lignes.length, nom.un, nom.plusieurs)} sélectionné${lignes.length > 1 ? "s" : ""}`}
          onVider={onVider}
        >
          <ActionGroupee
            onClick={() => setDialogue("archiver")}
            disabled={archivables.length === 0}
          >
            <Archive className="h-3 w-3" aria-hidden /> Archiver ({archivables.length})
          </ActionGroupee>
          <ActionGroupee danger onClick={() => setDialogue("supprimer")}>
            <Trash2 className="h-3 w-3" aria-hidden /> Supprimer ({lignes.length})
          </ActionGroupee>
        </BarreSelection>
      )}

      <ConfirmDialog
        open={dialogue !== null}
        onClose={() => setDialogue(null)}
        onConfirm={() => dialogue && agir(cibles, dialogue)}
        tone={dialogue === "supprimer" ? "danger" : "primary"}
        title={dialogue === "supprimer" ? `Supprimer ${ces} ?` : `Archiver ${ces} ?`}
        lead={
          dialogue === "supprimer"
            ? "C'est définitif."
            : "Ils ne sont plus proposés. Vous pourrez les republier depuis leur fiche."
        }
        detail={
          genre === "menus"
            ? "Les plats qu'ils contiennent ne sont pas touchés."
            : dialogue === "supprimer"
              ? "Un plat supprimé quitte aussi les semaines qui l'utilisent. Un plat déjà commandé ne peut pas être supprimé : la console proposera de l'archiver."
              : undefined
        }
        confirmLabel={dialogue === "supprimer" ? "Supprimer" : "Archiver"}
        pending={lot.isPending}
        error={lot.isError ? adminErrorMessage(lot.error) : null}
      >
        <ul className="mt-3 max-h-48 space-y-1 overflow-y-auto rounded-md bg-cream-soft px-3 py-2.5 text-[13px] text-navy">
          {cibles.map((x) => (
            <li key={x.id}>{x.nom}</li>
          ))}
        </ul>
      </ConfirmDialog>
    </>
  );
}
