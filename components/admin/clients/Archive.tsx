import Link from "next/link";
import Badge from "@/components/ui/Badge";
import InfoPopover from "@/components/ui/InfoPopover";
import { cn, formatDate, initials } from "@/lib/utils";
import type { ClientView } from "@/lib/api/adapt";
import { shortDate } from "./activite";

/* ─────────────────────────────────────────────────────────────────────────────
   Compte client supprimé (MajorD 08/12) : il est archivé, pas effacé. Il reste
   en lecture seule jusqu'à la fin de la durée légale de conservation, puis son
   nom et ses coordonnées sont effacés. Il ne s'affiche que sous l'onglet
   « Archivés », avec ce badge partout où le client apparaît.
   ───────────────────────────────────────────────────────────────────────────── */

const DASH = "—";

/** Badge « Archivé » et son info-bulle, en une phrase courte. */
export function ArchivedBadge({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <Badge tone="neutral">Archivé</Badge>
      <InfoPopover label="Que veut dire « Archivé » ?">
        Compte supprimé par le client. Gardé jusqu’à la fin de la durée légale,
        puis effacé.
      </InfoPopover>
    </span>
  );
}

/** « Compte supprimé le … · Conservé jusqu’au … ». */
export function ArchiveDates({ c }: { c: ClientView }) {
  return (
    <p className="text-xs text-ink-soft">
      {c.deletedAt
        ? `Compte supprimé le ${formatDate(c.deletedAt)}`
        : "Compte supprimé"}
      {c.retentionUntil && (
        <>
          <br />
          Conservé jusqu’au {formatDate(c.retentionUntil)}
        </>
      )}
    </p>
  );
}

function Cell({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="font-display text-sm font-bold text-navy">{value}</p>
      <p className="text-xs uppercase tracking-[0.06em] text-ink-soft">
        {label}
      </p>
    </div>
  );
}

/**
 * Carte d'un compte archivé : ni bouton Supprimer ni modification. Elle ouvre la
 * fiche (lecture seule) quand le profil existe encore.
 */
export function ArchivedClientCard({ c }: { c: ClientView }) {
  const body = (
    <>
      <div className="flex items-start gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cream-deep text-sm font-bold text-ink-mid">
          {c.name === "Client supprimé" ? "?" : initials(c.name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base font-bold text-navy">
            {c.name}
          </p>
          <ArchivedBadge className="mt-1" />
        </div>
      </div>
      <div className="mb-4 mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-cream-soft p-3 text-center">
        <Cell label="Sessions" value={c.sessionsCount ?? DASH} />
        <Cell
          label="Dernière session"
          value={c.lastSessionAt ? shortDate(c.lastSessionAt) : DASH}
        />
        <Cell
          label="Foyer"
          value={c.householdSize != null ? `${c.householdSize}` : DASH}
        />
      </div>
      <div className="mt-auto border-t border-[rgba(0,35,75,0.06)] pt-3">
        <ArchiveDates c={c} />
      </div>
    </>
  );
  return c.id ? (
    <Link
      href={`/clients/${c.id}`}
      className="card card-hover flex h-full flex-col p-5"
    >
      {body}
    </Link>
  ) : (
    <div className="card flex h-full flex-col p-5">{body}</div>
  );
}

/** Ligne de la vue tableau pour un compte archivé. */
export function ArchivedClientRow({
  c,
  cols,
}: {
  c: ClientView;
  cols: string;
}) {
  const content = (
    <>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream-deep text-xs font-bold text-ink-mid">
          {c.name === "Client supprimé" ? "?" : initials(c.name)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-navy">{c.name}</p>
          <ArchivedBadge />
        </div>
      </div>
      <p className="text-xs text-ink-mid">{c.city ?? DASH}</p>
      <p className="text-sm font-semibold text-navy tabular-nums">
        {c.sessionsCount ?? DASH}
      </p>
      <p className="text-sm text-ink-mid">
        {c.lastSessionAt ? shortDate(c.lastSessionAt) : DASH}
      </p>
      <p className="text-sm text-ink-mid">
        {c.retentionUntil
          ? `Conservé jusqu’au ${shortDate(c.retentionUntil)}`
          : DASH}
      </p>
      <span />
    </>
  );
  const cls = cn(
    "grid grid-cols-1 items-center gap-2 px-5 py-3.5 lg:gap-4",
    cols,
  );
  return c.id ? (
    <Link
      href={`/clients/${c.id}`}
      className={cn(cls, "transition-colors hover:bg-cream-soft")}
    >
      {content}
    </Link>
  ) : (
    <div className={cls}>{content}</div>
  );
}
