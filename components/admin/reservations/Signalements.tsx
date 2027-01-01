"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, Check, Flag, RotateCw } from "lucide-react";
import Badge from "@/components/ui/Badge";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import FilterTabs from "@/components/ui/FilterTabs";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toaster";
import WriteToUserButton from "@/components/admin/WriteToUserButton";
import { cn, formatDate, formatTime, timeAgo } from "@/lib/utils";
import { bookingStatusLabel } from "@/lib/api/bookings";
import { adminErrorMessage } from "@/lib/api/errors";
import {
  RESOLUTION_LABEL,
  useBookingIssues,
  useResolveIssue,
  type BookingIssue,
  type IssueResolution,
  type IssueState,
} from "@/lib/api/signalements";

/* ─────────────────────────────────────────────────────────────────────────────
   Réservations › Signalées (06/12, N° 2a).

   La liste des signalements envoyés par les batch cookers, et le détail de
   celui qu'on lit, avec les trois décisions : passer en réalisée, annuler la
   prestation, ou classer sans suite. Répondre se fait dans la messagerie, où
   le signalement est déjà arrivé.
   ───────────────────────────────────────────────────────────────────────────── */

const jourEtHeures = (b: BookingIssue["booking"]) =>
  `${new Date(b.startsAt).toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Europe/Paris",
  })}, ${formatTime(b.startsAt)}–${formatTime(b.endsAt)}`;

const quand = (iso: string) => `${formatDate(iso)} à ${formatTime(iso)}`;

export function Signalements() {
  const [etat, setEtat] = useState<IssueState>("open");
  const query = useBookingIssues(etat);
  const [choisi, setChoisi] = useState<string | null>(null);

  const liste = query.data?.data ?? [];
  const courant = liste.find((i) => i.id === choisi) ?? liste[0] ?? null;

  return (
    <div className="space-y-4">
      <FilterTabs<IssueState>
        value={etat}
        onChange={(v) => {
          setEtat(v);
          setChoisi(null);
        }}
        options={[
          { id: "open", label: "À trancher", count: query.data?.counts.open },
          { id: "resolved", label: "Traités" },
          { id: "all", label: "Tous" },
        ]}
      />

      {query.isLoadingError ? (
        <section className="card p-6">
          <p className="flex items-start gap-2 text-sm text-danger">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {adminErrorMessage(query.error)}
          </p>
          <button onClick={() => query.refetch()} className="btn btn-outline btn-sm mt-4">
            <RotateCw className="h-3 w-3" aria-hidden /> Réessayer
          </button>
        </section>
      ) : query.isPending ? (
        <SkeletonGroup className="space-y-3">
          <div className="card h-28 p-4">
            <Skeleton className="h-full rounded-[10px]" />
          </div>
          <div className="card h-56 p-4">
            <Skeleton className="h-full rounded-[10px]" />
          </div>
        </SkeletonGroup>
      ) : liste.length === 0 ? (
        <div className="card">
          <EmptyState
            Icon={Flag}
            title={etat === "open" ? "Aucun signalement à trancher" : "Aucun signalement"}
            text="Quand un batch cooker signale un problème sur une prestation, il arrive ici."
          />
        </div>
      ) : (
        <>
          <ul className="card divide-y divide-[rgba(0,35,75,0.06)] p-2">
            {liste.map((i) => {
              const actif = courant?.id === i.id;
              return (
                <li key={i.id}>
                  <button
                    type="button"
                    onClick={() => setChoisi(i.id)}
                    aria-current={actif ? "true" : undefined}
                    className={cn(
                      "grid w-full grid-cols-1 items-center gap-1 rounded-[10px] px-3.5 py-3 text-left text-[13px] transition-colors sm:grid-cols-[130px_minmax(0,1fr)_180px_110px] sm:gap-3",
                      actif ? "bg-terra-pale/45" : "hover:bg-cream-soft",
                    )}
                  >
                    <span className="font-mono text-xs text-ink">{i.booking.reference ?? "—"}</span>
                    <span className="truncate text-ink">
                      {i.booking.chef?.displayName ?? "Batch cooker"} →{" "}
                      {i.booking.client.fullName ?? "Client"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-terra-ink">
                      <Flag className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      <span className="truncate">{i.reasonLabel}</span>
                    </span>
                    <span className="text-ink-soft">{timeAgo(i.createdAt)}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {courant && <Detail key={courant.id} issue={courant} />}
        </>
      )}
    </div>
  );
}

function Detail({ issue }: { issue: BookingIssue }) {
  const toast = useToast();
  const resoudre = useResolveIssue();
  const [aConfirmer, setAConfirmer] = useState<IssueResolution | null>(null);
  const b = issue.booking;
  const ouvert = !issue.resolvedAt;

  const trancher = (resolution: IssueResolution) =>
    resoudre.mutate(
      { id: issue.id, resolution },
      {
        onSuccess: () => {
          setAConfirmer(null);
          toast.success(RESOLUTION_LABEL[resolution]);
        },
      },
    );

  return (
    <section className="card px-6 py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-terra-ink">
            Signalement du batch cooker
          </p>
          <h2 className="mt-2 font-display text-xl font-bold text-navy">{issue.reasonLabel}</h2>
        </div>
        {ouvert ? (
          <Badge tone="warning">À trancher</Badge>
        ) : (
          <Badge tone="success">
            {issue.resolution ? RESOLUTION_LABEL[issue.resolution] : "Traité"}
          </Badge>
        )}
      </div>

      <dl className="mt-3.5">
        <Ligne label="Prestation">
          <Link
            href={`/reservations/${b.id}`}
            className="font-semibold text-terra-ink underline-offset-4 hover:underline"
          >
            {b.reference ?? "Voir la réservation"}
          </Link>{" "}
          · {jourEtHeures(b)} · statut {bookingStatusLabel[b.status] ?? b.status}
        </Ligne>
        <Ligne label="Batch cooker">{b.chef?.displayName ?? "—"}</Ligne>
        <Ligne label="Client">{b.client.fullName ?? "—"}</Ligne>
        <Ligne label="Précision">
          {issue.details ?? <span className="text-ink-soft">Aucune précision.</span>}
        </Ligne>
        <Ligne label="Envoyé">{quand(issue.createdAt)}</Ligne>
        {issue.resolvedAt && <Ligne label="Traité">{quand(issue.resolvedAt)}</Ligne>}
      </dl>

      {resoudre.isError && (
        <p role="alert" className="mt-3 flex items-start gap-2 text-[13px] text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {adminErrorMessage(resoudre.error)}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {ouvert && (
          <>
            <button
              type="button"
              onClick={() => setAConfirmer("completed")}
              disabled={resoudre.isPending}
              className="btn btn-navy btn-sm"
            >
              <Check className="h-3.5 w-3.5" aria-hidden /> Passer en réalisée
            </button>
            <button
              type="button"
              onClick={() => setAConfirmer("cancelled")}
              disabled={resoudre.isPending}
              className="btn btn-primary btn-sm"
            >
              Annuler la prestation
            </button>
            <button
              type="button"
              onClick={() => setAConfirmer("dismissed")}
              disabled={resoudre.isPending}
              className="btn btn-outline btn-sm"
            >
              Classer sans suite
            </button>
          </>
        )}
        {b.chef?.userId && (
          <WriteToUserButton userId={b.chef.userId} className="ml-1" />
        )}
      </div>

      <ConfirmDialog
        open={aConfirmer !== null}
        onClose={() => setAConfirmer(null)}
        onConfirm={() => aConfirmer && trancher(aConfirmer)}
        pending={resoudre.isPending}
        tone={aConfirmer === "cancelled" ? "danger" : "primary"}
        title={
          aConfirmer === "completed"
            ? "Passer la prestation en réalisée ?"
            : aConfirmer === "cancelled"
              ? "Annuler la prestation ?"
              : "Classer le signalement sans suite ?"
        }
        lead={
          aConfirmer === "completed"
            ? "La prestation est marquée réalisée, comme si le batch cooker l’avait pointée. Le client peut alors la clôturer."
            : aConfirmer === "cancelled"
              ? "La prestation est annulée. Le client et le batch cooker sont prévenus."
              : "La prestation ne change pas. Le signalement passe dans « Traités »."
        }
        detail={
          aConfirmer === "dismissed"
            ? undefined
            : "Si la prestation ne peut pas prendre ce statut, rien ne change et le signalement reste à trancher."
        }
        confirmLabel={
          aConfirmer === "completed"
            ? "Passer en réalisée"
            : aConfirmer === "cancelled"
              ? "Annuler la prestation"
              : "Classer sans suite"
        }
      />
    </section>
  );
}

function Ligne({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-t border-[rgba(0,35,75,0.08)] py-2 text-[13px] leading-relaxed sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-3">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}
