"use client";

import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { useMemo, useState } from "react";
import posthog from "posthog-js";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  LayoutList,
  RotateCw,
  ShieldCheck,
  UtensilsCrossed,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import FilterTabs from "@/components/ui/FilterTabs";
import SearchField from "@/components/ui/SearchField";
import {
  ActionGroupee,
  BarreSelection,
  BilanRefus,
  Case,
  ToutChoisir,
  useSelection,
} from "@/components/ui/Selection";
import ReasonDialog from "@/components/ui/ReasonDialog";
import { useToast } from "@/components/ui/Toaster";
import ModerationDrawer from "@/components/admin/ModerationDrawer";
import { cn, formatDate, timeAgo } from "@/lib/utils";
import { moderatedLabel, moderatedTone, reasonCodeHint, reasonCodeLabel } from "@/lib/catalog-labels";
import {
  REASON_CODES,
  reviewFlagText,
  useFullReviewQueue,
  useMarkReviewed,
  useModerate,
  useModerationBatch,
  type ReasonCode,
  type ReviewItem,
  type ReviewKind,
} from "@/lib/api/moderation";
import { adminErrorMessage } from "@/lib/api/errors";
import { compte } from "@/lib/lot";
import { plie } from "@/lib/plats-recherche";

/* ─────────────────────────────────────────────────────────────────────────────
   Modération du catalogue des batch cookers.

   Ce contenu ne s'édite pas : il appartient à son auteur. La console le relit,
   et au besoin le retire du public avec un motif que l'auteur lira mot pour
   mot. Trois gestes, pas quatre.

   La file par défaut est `review=pending` : ce qui a été publié et que
   personne n'a encore regardé. C'est le travail du jour, pas l'inventaire.
   ───────────────────────────────────────────────────────────────────────────── */

type Scope = "pending" | "all";
type KindFilter = "both" | ReviewKind;
const PAGE_SIZE = 25;

/** Relire ou suspendre n'a de sens que sur une fiche en ligne ; relire, que si elle attend. */
const aRelire = (i: ReviewItem) => i.status === "published" && !!i.pendingSince;
const aSuspendre = (i: ReviewItem) => i.status === "published";

export default function ModerationPage() {
  const toast = useToast();
  const [scope, setScope] = useState<Scope>("pending");
  const [kind, setKind] = useState<KindFilter>("both");
  const [recherche, setRecherche] = useState("");
  const [pageVoulue, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const [dialogue, setDialogue] = useState<"relire" | "suspendre" | null>(null);
  const [bilan, setBilan] = useState<{
    titre: string;
    refus: { id: string; nom: string; raison: string }[];
  } | null>(null);

  const queue = useFullReviewQueue({
    review: scope === "pending" ? "pending" : undefined,
    type: kind === "both" ? undefined : kind,
  });
  const lot = useModerationBatch();

  const toutes = useMemo(() => queue.data ?? [], [queue.data]);
  const trouvees = useMemo(() => {
    const q = plie(recherche);
    return q
      ? toutes.filter((i) => plie(i.name).includes(q) || plie(i.chefName ?? "").includes(q))
      : toutes;
  }, [toutes, recherche]);

  const pages = Math.max(1, Math.ceil(trouvees.length / PAGE_SIZE));
  const page = Math.min(pageVoulue, pages);
  const items = trouvees.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const open = toutes.find((i) => i.id === openId) ?? null;

  const selection = useSelection(items, dialogue !== null || openId !== null);
  const relisibles = selection.choisis.filter(aRelire);
  const suspendables = selection.choisis.filter(aSuspendre);

  // On n'agit jamais sur une fiche qu'on ne voit plus : changer de vue vide le choix.
  const changerVue = (geste: () => void) => {
    geste();
    setPage(1);
    selection.vider();
  };
  const allerA = (p: number) => {
    setPage(p);
    selection.vider();
  };

  function agir(
    cibles: ReviewItem[],
    decision: { reason: string; reasonCode?: ReasonCode; notifyChef: boolean } | null,
  ) {
    lot.mutate(
      { items: cibles, decision },
      {
        onSuccess: ({ faits, refus }) => {
          setDialogue(null);
          selection.vider();
          const geste = decision ? "suspendue" : "relue";
          const n = faits.length;
          const fait = `${compte(n, "fiche")} ${geste}${n > 1 ? "s" : ""}`;
          if (n > 0) {
            posthog.capture(
              decision ? "moderation_items_suspended" : "moderation_items_reviewed",
              { count: n, notify_chef: decision?.notifyChef },
            );
          }
          if (refus.length === 0) {
            setBilan(null);
            toast.success(
              fait,
              decision?.notifyChef ? "Les batch cookers reçoivent le motif par email." : undefined,
            );
          } else {
            setBilan({
              titre: `${fait}, ${refus.length} refusée${refus.length > 1 ? "s" : ""}`,
              refus: refus.map(({ item, erreur }) => ({
                id: item.id,
                nom: item.name,
                raison: adminErrorMessage(erreur),
              })),
            });
          }
        },
      },
    );
  }

  return (
    <div className="space-y-6">
      <section
        className="card flex flex-wrap items-center justify-between gap-4 p-6"
      >
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-pale text-teal">
            <ShieldCheck className="h-6 w-6" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-navy tabular-nums">
              {queue.isPending
                ? "Lecture de la file…"
                : scope === "pending"
                  ? `${toutes.length} à relire`
                  : `${toutes.length} publications`}
            </h2>
            <p className="text-sm text-ink-soft">
              {scope === "pending"
                ? "Les plats et menus mis en ligne que personne n'a encore regardés."
                : "Tout ce que les batch cookers ont publié, relu ou non."}
            </p>
          </div>
        </div>
        <div className="hairline flex items-center gap-1 rounded-full border bg-paper p-1">
          {(
            [
              { id: "pending", label: "À relire" },
              { id: "all", label: "Tout" },
            ] as const
          ).map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={scope === id}
              onClick={() => changerVue(() => setScope(id))}
              className={cn(
                "rounded-md px-4 py-2 text-sm font-semibold transition-colors",
                scope === id ? "bg-navy text-white" : "text-ink-mid hover:text-navy",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchField
          value={recherche}
          onChange={(v) => changerVue(() => setRecherche(v))}
          placeholder="Un plat, un menu, un batch cooker…"
          label="Rechercher un plat, un menu ou un batch cooker"
          className="w-full lg:max-w-md lg:flex-1"
        />
        <FilterTabs<KindFilter>
          value={kind}
          onChange={(k) => changerVue(() => setKind(k))}
          options={[
            { id: "both", label: "Plats et menus" },
            { id: "dish", label: "Plats seuls" },
            { id: "menu", label: "Menus seuls" },
          ]}
        />
      </div>

      {bilan && (
        <BilanRefus titre={bilan.titre} refus={bilan.refus} onFermer={() => setBilan(null)} />
      )}

      {queue.isLoadingError ? (
        <section className="card p-6">
          <p className="flex items-start gap-2 text-sm text-danger">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {adminErrorMessage(queue.error)}
          </p>
          <button onClick={() => queue.refetch()} className="btn btn-outline btn-sm mt-4">
            <RotateCw className="h-3 w-3" aria-hidden /> Réessayer
          </button>
        </section>
      ) : queue.isPending ? (
        <SkeletonGroup className="space-y-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="card h-20 p-4">
              <Skeleton className="h-full rounded-[10px]" />
            </div>
          ))}
        </SkeletonGroup>
      ) : items.length === 0 && recherche.trim() ? (
        <div className="card flex flex-wrap items-center justify-between gap-3 p-6">
          <p className="text-sm text-ink-soft">
            Aucune fiche ne correspond à « {recherche.trim()} ».
          </p>
          <button
            type="button"
            onClick={() => changerVue(() => setRecherche(""))}
            className="btn btn-outline btn-sm"
          >
            Effacer la recherche
          </button>
        </div>
      ) : items.length === 0 ? (
        <section className="card">
          <EmptyState
            Icon={ShieldCheck}
            title={scope === "pending" ? "Rien à relire" : "Aucune publication"}
            text={
              scope === "pending"
                ? "Tout ce qui a été publié a été regardé. La file se remplira d'elle-même."
                : "Les batch cookers n'ont encore rien mis en ligne."
            }
          />
        </section>
      ) : (
        <>
          <ToutChoisir
            n={items.length}
            choisis={selection.choisis.length}
            nom={{ un: "la fiche affichée", plusieurs: "fiches affichées" }}
            onTout={selection.tout}
            onVider={selection.vider}
            className="px-4"
          />
          <ul className="space-y-2">
            {items.map((item, i) => (
              <QueueRow
                key={item.id || i}
                item={item}
                choisi={selection.a(item.id)}
                onChoisir={() => selection.basculer(item.id)}
                onOpen={() => setOpenId(item.id)}
              />
            ))}
          </ul>

          {pages > 1 && (
            <nav
              aria-label="Pagination de la file"
              className="flex items-center justify-between"
            >
              <p className="text-[13px] text-ink-soft tabular-nums">
                Page {page} sur {pages} · {trouvees.length} au total
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => allerA(page - 1)}
                  disabled={page <= 1}
                  className="btn btn-outline btn-sm"
                >
                  <ChevronLeft className="h-3 w-3" aria-hidden /> Précédent
                </button>
                <button
                  onClick={() => allerA(page + 1)}
                  disabled={page >= pages}
                  className="btn btn-outline btn-sm"
                >
                  Suivant <ChevronRight className="h-3 w-3" aria-hidden />
                </button>
              </div>
            </nav>
          )}

          {selection.choisis.length > 0 && (
            <BarreSelection
              texte={`${compte(selection.choisis.length, "fiche")} sélectionnée${selection.choisis.length > 1 ? "s" : ""}`}
              onVider={selection.vider}
            >
              <ActionGroupee
                onClick={() => setDialogue("relire")}
                disabled={relisibles.length === 0}
              >
                <ShieldCheck className="h-3 w-3" aria-hidden /> Marquer relues ({relisibles.length})
              </ActionGroupee>
              <ActionGroupee
                danger
                onClick={() => setDialogue("suspendre")}
                disabled={suspendables.length === 0}
              >
                <EyeOff className="h-3 w-3" aria-hidden /> Suspendre ({suspendables.length})
              </ActionGroupee>
            </BarreSelection>
          )}
        </>
      )}

      <ModerationDrawer item={open} onClose={() => setOpenId(null)} />

      <ConfirmDialog
        open={dialogue === "relire"}
        onClose={() => setDialogue(null)}
        onConfirm={() => agir(relisibles, null)}
        title={`Marquer ${compte(relisibles.length, "fiche")} comme relue${relisibles.length > 1 ? "s" : ""} ?`}
        lead="Elles quittent la file. Elles y reviennent si leur auteur les modifie."
        detail="Vérifiez que les allergènes ont bien été regardés sur chacune."
        confirmLabel="Marquer comme relues"
        pending={lot.isPending}
        error={lot.isError ? adminErrorMessage(lot.error) : null}
      >
        <ListeNoms items={relisibles} />
      </ConfirmDialog>

      {/* Montée à l'ouverture : un motif écrit pour un autre lot ne revient pas. */}
      {dialogue === "suspendre" && (
        <ReasonDialog
          open
          onClose={() => setDialogue(null)}
          title={`Suspendre ${compte(suspendables.length, "fiche")}`}
          lead="Elles quittent le public immédiatement. Chaque batch cooker concerné lit ce même motif mot pour mot : il doit valoir pour toutes."
          placeholder="Les allergènes déclarés ne correspondent pas aux ingrédients de la recette."
          confirmLabel={suspendables.length > 1 ? "Tout suspendre" : "Suspendre"}
          pending={lot.isPending}
          error={lot.isError ? adminErrorMessage(lot.error) : null}
          codes={REASON_CODES.map((code) => ({
            code,
            label: reasonCodeLabel[code],
            hint: reasonCodeHint[code],
          }))}
          notify={{
            label: "Prévenir les batch cookers par email",
            hint: "Un email par fiche suspendue.",
            defaultOn: true,
          }}
          onConfirm={(reason, extra) =>
            agir(suspendables, {
              reason,
              ...(extra.code ? { reasonCode: extra.code as ReasonCode } : {}),
              notifyChef: extra.notify,
            })
          }
        >
          <ListeNoms items={suspendables} />
        </ReasonDialog>
      )}
    </div>
  );
}

/** Ce sur quoi on s'apprête à agir, nom par nom. */
function ListeNoms({ items }: { items: ReviewItem[] }) {
  return (
    <ul className="mt-3 max-h-48 space-y-1 overflow-y-auto rounded-md bg-cream-soft px-3 py-2.5 text-[13px] text-navy">
      {items.map((i) => (
        <li key={i.id}>
          {i.name}
          {i.chefName && <span className="text-ink-soft"> · {i.chefName}</span>}
        </li>
      ))}
    </ul>
  );
}

/* ── Une ligne de la file ──────────────────────────────────────────────────── */

function QueueRow({
  item,
  choisi,
  onChoisir,
  onOpen,
}: {
  item: ReviewItem;
  choisi: boolean;
  onChoisir: () => void;
  onOpen: () => void;
}) {
  const toast = useToast();
  const review = useMarkReviewed();
  const moderate = useModerate();
  const [dialog, setDialog] = useState<"suspend" | "reinstate" | null>(null);

  const Icon = item.kind === "menu" ? LayoutList : UtensilsCrossed;
  /*
   * Ce qui mérite un regard vient de `flags`, décidé par l'API.
   *
   * On le calculait ici depuis `allergens` et `allergensNone` — deux champs
   * que cette route n'envoie pas. Résultat : « allergènes non déclarés »
   * s'affichait sur **chaque** ligne de la file, y compris les fiches
   * complètes.
   */
  const drapeaux = item.flags;

  function markReviewed() {
    review.mutate(
      { id: item.id, kind: item.kind },
      {
        onSuccess: () => {
          posthog.capture("moderation_item_reviewed", {
            content_type: item.kind,
          });
          toast.success(`« ${item.name} » marqué comme relu`, "Il quitte la file.");
        },
        onError: (e) => toast.error("Le marquage a échoué", adminErrorMessage(e)),
      },
    );
  }

  function decide(
    status: "suspended" | "published",
    reason: string,
    extra: { code?: string; notify: boolean },
  ) {
    moderate.mutate(
      {
        id: item.id,
        kind: item.kind,
        status,
        reason,
        ...(status === "suspended" && extra.code
          ? { reasonCode: extra.code as ReasonCode }
          : {}),
        ...(status === "suspended" ? { notifyChef: extra.notify } : {}),
      },
      {
        onSuccess: () => {
          posthog.capture(
            status === "suspended" ? "moderation_item_suspended" : "moderation_item_reinstated",
            {
              content_type: item.kind,
              notify_chef: status === "suspended" ? extra.notify : undefined,
            },
          );
          setDialog(null);
          toast.success(
            status === "suspended"
              ? `« ${item.name} » est retiré du public`
              : `« ${item.name} » est de nouveau en ligne`,
            status === "suspended" && extra.notify
              ? "Le batch cooker reçoit le motif par email."
              : undefined,
          );
        },
        onError: (e) =>
          toast.error(
            status === "suspended" ? "La suspension a échoué" : "La remise en ligne a échoué",
            adminErrorMessage(e),
          ),
      },
    );
  }

  return (
    <li className={cn("card p-4", choisi && "bg-cream-soft")}>
      <div className="flex flex-wrap items-center gap-4">
        <Case checked={choisi} onChange={onChoisir} label={`Sélectionner ${item.name}`} />
        {/*
         * La vignette revient : la ligne porte `imageUrl` depuis le 17/10. Un
         * contenu sans photo garde son icône plutôt qu'un cadre vide — c'est
         * aussi une information pour le modérateur.
         */}
        {item.imageUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={item.imageUrl}
            alt=""
            className="h-14 w-14 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-cream-deep text-ink-soft"
          >
            <Icon className="h-5 w-5" />
          </span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpen}
              className="truncate text-sm font-semibold text-navy underline-offset-2 hover:underline"
            >
              {item.name}
            </button>
            <Badge tone={moderatedTone[item.status]} dot>
              {moderatedLabel[item.status]}
            </Badge>
            {item.kind === "menu" && (
              <Badge tone="navy">
                Menu{item.dishCount != null ? ` · ${item.dishCount} plats` : ""}
              </Badge>
            )}
            {drapeaux.map((f) => (
              <Badge
                key={f}
                tone={f === "no-allergens-declared" ? "warning" : "info"}
                dot
              >
                {reviewFlagText(f)}
              </Badge>
            ))}
          </div>
          <p className="mt-1 truncate text-xs text-ink-soft">
            {[
              item.chefName ?? "Batch cooker inconnu",
              item.kind === "menu" && item.dishCount != null
                ? `${item.dishCount} plats`
                : null,
              /* Un menu ne déclare pas ses allèrgènes : ses plats le font. */
              item.kind === "dish" && item.prepMinutes != null
                ? `${item.prepMinutes} min`
                : null,
              item.kind === "dish" && item.allergensNone
                ? "sans allèrgène déclaré"
                : item.kind === "dish" && item.allergens.length > 0
                  ? `${item.allergens.length} allèrgène${item.allergens.length > 1 ? "s" : ""}`
                  : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {item.publishedAt && (
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-ink-soft">
              <Clock className="h-3 w-3" aria-hidden />
              publié {timeAgo(item.publishedAt)}
              {item.reviewedAt && ` · relu le ${formatDate(item.reviewedAt)}`}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button onClick={onOpen} className="btn btn-sm btn-outline">
            <Eye className="h-3 w-3" aria-hidden /> Voir la fiche
          </button>
          {item.status === "published" && (
            <>
              {/* En attente, pas « jamais relu » : une fiche modifiée ou republiée revient avec sa date de relecture. */}
              {item.pendingSince && (
                <button
                  onClick={markReviewed}
                  disabled={review.isPending}
                  className="btn btn-sm btn-ghost"
                >
                  <ShieldCheck className="h-3 w-3" aria-hidden /> Relu
                </button>
              )}
              <button
                onClick={() => setDialog("suspend")}
                className="btn btn-sm border border-danger/40 text-danger hover:bg-danger-soft"
              >
                <EyeOff className="h-3 w-3" aria-hidden /> Suspendre
              </button>
            </>
          )}
          {item.status === "suspended" && (
            <button
              onClick={() => setDialog("reinstate")}
              className="btn btn-sm border border-success/40 text-success hover:bg-success-soft"
            >
              <Eye className="h-3 w-3" aria-hidden /> Remettre en ligne
            </button>
          )}
        </div>
      </div>

      <ReasonDialog
        open={dialog === "suspend"}
        onClose={() => setDialog(null)}
        title={`Suspendre « ${item.name} »`}
        lead="La fiche quitte le public immédiatement. Le batch cooker lit ce motif mot pour mot : dites ce qui bloque et ce qu'il doit corriger."
        placeholder="La recette contient du beurre et de la crème, mais le lait n'est pas déclaré dans les allergènes."
        confirmLabel="Suspendre"
        pending={moderate.isPending}
        error={moderate.isError ? adminErrorMessage(moderate.error) : null}
        codes={REASON_CODES.map((c) => ({
          code: c,
          label: reasonCodeLabel[c],
          hint: reasonCodeHint[c],
        }))}
        notify={{
          label: "Prévenir le batch cooker par email",
          hint: "Sans email, il découvrira la suspension en ouvrant sa vitrine.",
          defaultOn: true,
        }}
        onConfirm={(reason, extra) => decide("suspended", reason, extra)}
      />

      <ReasonDialog
        open={dialog === "reinstate"}
        onClose={() => setDialog(null)}
        title={`Remettre « ${item.name} » en ligne`}
        lead="La fiche redevient publique. Le motif reste au dossier : il dit pourquoi la suspension est levée."
        placeholder="Les allergènes ont été corrigés : le lait est maintenant déclaré."
        confirmLabel="Remettre en ligne"
        pending={moderate.isPending}
        error={moderate.isError ? adminErrorMessage(moderate.error) : null}
        onConfirm={(reason, extra) => decide("published", reason, extra)}
      />
    </li>
  );
}
