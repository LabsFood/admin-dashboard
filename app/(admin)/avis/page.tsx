"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, EyeOff, Flag, MessageSquareQuote, Star } from "lucide-react";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import FilterTabs from "@/components/ui/FilterTabs";
import ReasonDialog from "@/components/ui/ReasonDialog";
import StatCard from "@/components/ui/StatCard";
import ViewToggle, { useVue, type Vue } from "@/components/ui/ViewToggle";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import {
  HIDE_REASONS,
  useAdminReviews,
  useModerateReview,
  type AdminReview,
  type HideReason,
  type ReviewFilter,
} from "@/lib/api/reviews";
import { formatDate } from "@/lib/utils";

/*
 * Avis clients (FLOW-06, CGU art. 9). Un avis est publié dès qu'il est écrit :
 * la prestation réalisée en est la vérification. La console tranche les
 * signalements des batch cookers, le plus ancien d'abord : maintenir, ou
 * masquer avec un motif. Un avis masqué sort de la note ; son auteur et le
 * batch cooker reçoivent la décision par e-mail.
 */
export default function AvisPage() {
  // `useSearchParams` impose une frontière Suspense au rendu statique.
  return (
    <Suspense fallback={<SkeletonGroup label="Chargement des avis"><Skeleton className="h-44" /></SkeletonGroup>}>
      <Avis />
    </Suspense>
  );
}

const FILTRES: ReviewFilter[] = ["reported", "published", "hidden", "all"];

function Avis() {
  // `?etat=published` : ce que la fiche d'un client ouvre directement.
  const etat = useSearchParams().get("etat") as ReviewFilter | null;
  const [choisi, setChoisi] = useState<ReviewFilter | null>(
    etat && FILTRES.includes(etat) ? etat : null,
  );
  // On ouvre sur les signalés s'il y en a, sinon sur tous : la page s'ouvrait vide (23/12).
  const signales = useAdminReviews("reported").data?.stats.reported;
  const filter = choisi ?? (signales === 0 ? "all" : "reported");
  const [page, setPage] = useState(1);
  const reviews = useAdminReviews(filter, page);
  const stats = reviews.data?.stats;
  const [vue, setVue] = useVue("avis");

  const choose = (f: ReviewFilter) => {
    setChoisi(f);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatCard
          Icon={Star}
          label="Note moyenne"
          value={stats?.averageRating != null ? stats.averageRating.toLocaleString("fr-FR") : "—"}
          loading={reviews.isPending}
        />
        <StatCard
          Icon={BadgeCheck}
          label="Avis publiés"
          value={stats?.published ?? 0}
          tone="teal"
          loading={reviews.isPending}
        />
        <StatCard
          Icon={Flag}
          label="Signalés"
          value={stats?.reported ?? 0}
          tone="terra"
          loading={reviews.isPending}
        />
        <StatCard
          Icon={EyeOff}
          label="Masqués"
          value={stats?.hidden ?? 0}
          tone="navy"
          loading={reviews.isPending}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <FilterTabs<ReviewFilter>
          value={filter}
          onChange={choose}
          options={[
            { id: "reported", label: "Signalés", count: stats?.reported },
            { id: "published", label: "Publiés" },
            { id: "hidden", label: "Masqués" },
            { id: "all", label: "Tous" },
          ]}
        />
        <div className="sm:ml-auto">
          <ViewToggle value={vue} onChange={setVue} />
        </div>
      </div>

      {reviews.isPending ? (
        <SkeletonGroup label="Chargement des avis" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </SkeletonGroup>
      ) : reviews.isLoadingError ? (
        <EmptyState
          Icon={MessageSquareQuote}
          title="Les avis n’ont pas pu être chargés"
          text={adminErrorMessage(reviews.error)}
        />
      ) : reviews.data.data.length === 0 ? (
        <EmptyState
          Icon={MessageSquareQuote}
          title={filter === "reported" ? "Aucun avis signalé" : "Aucun avis"}
          text={
            filter === "reported"
              ? "Quand un batch cooker signale un avis, il arrive ici. L’avis reste en ligne jusqu’à votre décision."
              : "Les avis arrivent après les prestations réalisées : les clients ont 30 jours pour noter."
          }
        />
      ) : (
        <>
          {vue === "cartes" ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {reviews.data.data.map((review) => (
                <ReviewItem key={review.id} review={review} vue="cartes" />
              ))}
            </div>
          ) : (
            <div className="card overflow-hidden">
              <div
                aria-hidden
                className={`hidden border-b border-[rgba(0,35,75,0.06)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.06em] text-ink-soft lg:grid ${LIST_COLS}`}
              >
                <span>Client → batch cooker</span>
                <span>Note</span>
                <span>Commentaire</span>
                <span className="text-right">Statut et action</span>
              </div>
              <ul className="divide-y divide-[rgba(0,35,75,0.06)]">
                {reviews.data.data.map((review) => (
                  <ReviewItem key={review.id} review={review} vue="liste" />
                ))}
              </ul>
            </div>
          )}
          {(reviews.data.meta.hasNextPage || page > 1) && (
            <div className="flex justify-between text-sm font-semibold text-navy">
              <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="disabled:text-ink-soft">
                ← Précédents
              </button>
              <button
                disabled={!reviews.data.meta.hasNextPage}
                onClick={() => setPage((p) => p + 1)}
                className="disabled:text-ink-soft"
              >
                Suivants →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${rating} sur 5`}>
      {Array.from({ length: 5 }).map((_, s) => (
        <Star
          key={s}
          aria-hidden
          className={`h-4 w-4 ${s < rating ? "fill-terra text-terra" : "fill-cream-deep text-cream-deep"}`}
        />
      ))}
    </span>
  );
}

/* Colonnes de la vue Liste, partagées par l'en-tête et chaque ligne. */
const LIST_COLS = "lg:grid-cols-[15rem_6.5rem_minmax(0,1fr)_auto] lg:gap-x-6";

/*
 * Un avis, en carte ou en ligne : mêmes informations, mêmes décisions. Seule la
 * mise en page change.
 */
function ReviewItem({ review, vue }: { review: AdminReview; vue: Vue }) {
  const moderate = useModerateReview();
  const toast = useToast();
  const [hiding, setHiding] = useState(false);
  const pendingReport = !!review.report && !review.report.decidedAt;

  const keep = () =>
    moderate.mutate(
      { id: review.id, decision: "keep" },
      {
        onSuccess: () =>
          toast.success(
            "Avis maintenu",
            review.report ? "Le batch cooker et l’auteur sont prévenus par e-mail." : undefined,
          ),
        onError: (e) => toast.error("La décision a échoué", adminErrorMessage(e)),
      },
    );

  const who = (
    <p className="font-display text-base font-bold text-navy">
      {review.authorFirstName} <span className="text-ink-soft">→</span> {review.chefName}
    </p>
  );

  const details = (
    <>
      {review.comment ? (
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-mid">
          “{review.comment}”
        </p>
      ) : (
        <p className="mt-3 text-sm text-ink-soft">Note sans commentaire.</p>
      )}

      {review.reply && (
        <p className="mt-3 border-l-2 border-terra pl-3 text-sm text-ink-mid">
          <span className="font-semibold text-navy">Réponse du batch cooker :</span> {review.reply.body}
        </p>
      )}

      {review.report && (
        <p className="mt-3 rounded-md bg-warning-soft px-3 py-2 text-sm text-ink-mid">
          <span className="font-semibold text-navy">
            Signalé par {review.chefName} le {formatDate(review.report.createdAt)}
          </span>{" "}
          · {HIDE_REASONS[review.report.reason]}
          {review.report.detail && <> : « {review.report.detail} »</>}
        </p>
      )}

      {review.moderation && (
        <p className="mt-3 text-xs text-ink-soft">
          Décision du {formatDate(review.moderation.decidedAt)} :{" "}
          {review.moderation.reason ? `masqué (${HIDE_REASONS[review.moderation.reason]})` : "maintenu"}
          {review.moderation.note && <> · « {review.moderation.note} »</>}
        </p>
      )}
    </>
  );

  const status = (
    <Badge tone={review.status === "hidden" ? "neutral" : pendingReport ? "warning" : "success"}>
      {review.status === "hidden" ? "Masqué" : pendingReport ? "Signalé, en ligne" : "Publié"}
    </Badge>
  );

  const actions = (
    <div className="flex gap-2">
      {(pendingReport || review.status === "hidden") && (
        <button
          onClick={keep}
          disabled={moderate.isPending}
          className="rounded-md border border-[rgba(0,35,75,0.12)] bg-paper px-3 py-1.5 text-xs font-semibold text-navy hover:bg-cream disabled:opacity-60"
        >
          {review.status === "hidden" ? "Republier" : "Maintenir publié"}
        </button>
      )}
      {review.status === "published" && (
        <button
          onClick={() => setHiding(true)}
          className="whitespace-nowrap rounded-md bg-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-mid"
        >
          Masquer avec un motif
        </button>
      )}
    </div>
  );

  const dialog = (
    <ReasonDialog
      open={hiding}
      onClose={() => setHiding(false)}
      title="Masquer cet avis"
      lead="L’avis quitte la fiche du batch cooker et sort de sa note. Son auteur reçoit ce texte par e-mail, avec le motif : expliquez ce qui pose problème. Les CGU (art. 9) n’autorisent le retrait que pour ces motifs, jamais parce qu’un avis est négatif."
      placeholder="Le commentaire porte sur un litige de paiement sans rapport avec la prestation."
      confirmLabel="Masquer l’avis"
      pending={moderate.isPending}
      error={moderate.isError ? adminErrorMessage(moderate.error) : null}
      codes={(Object.keys(HIDE_REASONS) as HideReason[]).map((code) => ({
        code,
        label: HIDE_REASONS[code],
      }))}
      onConfirm={(note, extra) => {
        if (!extra.code) {
          toast.error("Choisissez un motif", "Les CGU n’autorisent le retrait que pour l’un d’eux.");
          return;
        }
        moderate.mutate(
          { id: review.id, decision: "hide", reason: extra.code as HideReason, note },
          {
            onSuccess: () => {
              setHiding(false);
              toast.success(
                "Avis masqué",
                review.report
                  ? "L’auteur et le batch cooker sont prévenus par e-mail."
                  : "Son auteur est prévenu par e-mail.",
                );
              },
            },
          );
        }}
      />
  );

  if (vue === "liste") {
    return (
      <li className={`flex flex-col gap-3 px-5 py-4 lg:grid lg:items-start ${LIST_COLS}`}>
        <div className="min-w-0">
          {who}
          <p className="mt-0.5 text-xs tabular-nums text-ink-soft">
            {review.bookingReference ?? "Prestation"} · du {formatDate(review.prestationDate)}
          </p>
          <p className="text-xs tabular-nums text-ink-soft">Publié le {formatDate(review.createdAt)}</p>
        </div>
        <div className="lg:pt-0.5">
          <Stars rating={review.rating} />
        </div>
        <div className="min-w-0 [&>*:first-child]:mt-0">{details}</div>
        <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end lg:gap-4">
          {status}
          {actions}
        </div>
        {dialog}
      </li>
    );
  }

  return (
    <article className="card flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {who}
          <p className="text-xs tabular-nums text-ink-soft">
            Prestation {review.bookingReference ?? ""} du {formatDate(review.prestationDate)} ·
            publié le {formatDate(review.createdAt)}
          </p>
        </div>
        <Stars rating={review.rating} />
      </div>

      {details}

      <div className="mt-4 flex flex-1 flex-wrap items-end justify-between gap-2 border-t border-[rgba(0,35,75,0.06)] pt-3">
        {status}
        {actions}
      </div>

      {dialog}
    </article>
  );
}
