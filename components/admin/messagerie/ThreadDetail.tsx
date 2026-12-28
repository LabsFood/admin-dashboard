"use client";

import Link from "next/link";
import { ArrowUpRight, Calendar, PanelRightClose, PanelRightOpen, TriangleAlert } from "lucide-react";
import { Avatar } from "@/components/uistacks/avatar";
import { Badge } from "@/components/uistacks/badge";
import { IconButton } from "@/components/uistacks/icon-button";
import { bookingStatusText, useBookings } from "@/lib/api/bookings";
import type { AdminConversation } from "@/lib/api/messaging";
import { formatDateLong, formatTime } from "@/lib/utils";
import { peopleOf, type Person } from "./ConversationPeople";
import { anneeParis, minuitParis } from "@/lib/time";

const B = "border-[rgba(0,35,75,0.07)]";

/** Ton du statut de prestation, comme ailleurs dans la console. */
function statusTone(status: string) {
  if (status === "cancelled" || status === "disputed") return "danger" as const;
  if (status === "pending") return "warning" as const;
  if (status === "completed" || status === "delivered") return "success" as const;
  return "info" as const;
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** « 12 décembre », avec l'année seulement si ce n'est pas la nôtre. */
function dayMonth(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    ...(anneeParis(d) !== anneeParis() ? { year: "numeric" } : {}),
    timeZone: "Europe/Paris",
  });
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={`border-b ${B} px-4 py-4`}>
      <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink-soft">{title}</h3>
      {children}
    </section>
  );
}

function PersonLine({ person, role }: { person: Person; role: string }) {
  const name = (
    <span className="flex items-center gap-1 text-sm font-semibold text-navy">
      <span className="truncate">{person.name}</span>
      {person.href && <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-soft" aria-hidden />}
    </span>
  );
  return (
    <div className="flex items-center gap-2.5">
      <Avatar
        name={person.name === "Compte supprimé" ? undefined : person.name}
        tone={person.kind === "batch cooker" ? "chef" : "client"}
        size="sm"
        aria-hidden
      />
      <div className="min-w-0">
        {person.href ? (
          <Link href={person.href} className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-terra">
            {name}
          </Link>
        ) : (
          name
        )}
        <p className="text-xs text-ink-soft">{role}</p>
      </div>
    </div>
  );
}

function Booking({
  booking,
  withChef,
}: {
  booking: { id: string; reference: string | null; status: string; startsAt: string; endsAt: string };
  withChef?: string | null;
}) {
  return (
    <>
      <Link
        href={`/reservations/${booking.id}`}
        className="flex items-center gap-1 text-sm font-semibold text-navy hover:underline"
      >
        {booking.reference ?? "Prestation"}
        <ArrowUpRight className="h-3.5 w-3.5 text-ink-soft" aria-hidden />
      </Link>
      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-mid">
        <Calendar className="h-3.5 w-3.5 shrink-0 text-ink-soft" aria-hidden />
        {capital(formatDateLong(booking.startsAt).replace(/ \d{4}$/, ""))} · {formatTime(booking.startsAt)}-
        {formatTime(booking.endsAt)}
      </p>
      <div className="mt-1.5">
        <Badge tone={statusTone(booking.status)} variant="status" dot>
          {bookingStatusText(booking.status)}
        </Badge>
      </div>
      {withChef && <p className="mt-2 text-xs text-ink-soft">Avec {withChef}</p>}
    </>
  );
}

/** La prochaine prestation de la personne qui écrit au support. */
function NextBooking({ conversation }: { conversation: AdminConversation }) {
  const u = conversation.supportUser;
  const isChef = u?.role === "chef";
  const bookings = useBookings({
    clientId: !isChef ? u?.userId : undefined,
    chefId: isChef ? (u?.chefProfileId ?? undefined) : undefined,
    from: minuitParis(),
    limit: 20,
    enabled: !!u && (!isChef || !!u.chefProfileId),
  });
  const next = (bookings.data?.data ?? [])
    .filter((b) => b.status !== "cancelled")
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];

  if (!u) return null;
  return (
    <Section title="Prestation à venir">
      {bookings.isPending ? (
        <p className="text-xs text-ink-soft">Chargement…</p>
      ) : next ? (
        <Booking booking={next} withChef={!isChef ? next.chef?.displayName : null} />
      ) : (
        <p className="text-xs text-ink-soft">Aucune prestation à venir.</p>
      )}
    </Section>
  );
}

/**
 * Le contexte du fil ouvert : la prestation, les personnes, le signalement.
 * Rabattu, il ne garde qu'une bande avec de quoi le rouvrir.
 */
export default function ThreadDetail({
  conversation,
  collapsed,
  onToggle,
}: {
  conversation: AdminConversation;
  collapsed: boolean;
  onToggle: () => void;
}) {
  const people = peopleOf(conversation);
  const isSupport = conversation.type === "support";

  if (collapsed) {
    return (
      <aside className={`hidden min-h-0 flex-col items-center gap-3 border-l ${B} bg-paper py-3 xl:flex`}>
        <IconButton aria-label="Afficher le détail" variant="ghost" size="sm" onClick={onToggle}>
          <PanelRightOpen />
        </IconButton>
        {conversation.contactFlaggedAt && (
          <>
            <span className="h-px w-6 bg-[rgba(0,35,75,0.08)]" />
            <span title="Signalement à traiter" className="text-[#8A6212]">
              <TriangleAlert className="h-4 w-4" aria-label="Signalement à traiter" />
            </span>
          </>
        )}
      </aside>
    );
  }

  return (
    <aside className={`scroll-thin hidden min-h-0 overflow-y-auto border-l ${B} bg-paper xl:block`} aria-label="Détail de la conversation">
      <div className={`flex items-center justify-between border-b ${B} py-2 pl-4 pr-2`}>
        <span className="text-xs font-semibold text-navy">Détail</span>
        <IconButton aria-label="Rabattre le détail" variant="ghost" size="sm" onClick={onToggle}>
          <PanelRightClose />
        </IconButton>
      </div>

      {isSupport ? (
        <>
          <Section title="Personne">
            <PersonLine
              person={people[0]}
              role={conversation.supportUser?.role === "chef" ? "Batch cooker" : "Client"}
            />
            {conversation.supportUser?.email && (
              <p className="mt-2.5 truncate text-xs text-ink-mid">{conversation.supportUser.email}</p>
            )}
            <p className="text-xs text-ink-soft">
              Écrit au support depuis le {dayMonth(conversation.createdAt)}
            </p>
          </Section>
          <NextBooking conversation={conversation} />
        </>
      ) : (
        <>
          <Section title="Prestation">
            {conversation.booking ? (
              <Booking booking={conversation.booking} />
            ) : (
              <p className="text-xs text-ink-soft">Aucune prestation en cours entre eux.</p>
            )}
          </Section>
          <Section title="Participants">
            <div className="space-y-3">
              <PersonLine person={people[0]} role="Client" />
              <PersonLine person={people[1]} role="Batch cooker" />
            </div>
          </Section>
        </>
      )}

      {conversation.contactFlaggedAt && (
        <Section title="Signalement">
          <p className="text-xs leading-relaxed text-ink-mid">
            Un numéro ou un e-mail a été détecté le{" "}
            {dayMonth(conversation.contactFlaggedAt)} à{" "}
            {formatTime(conversation.contactFlaggedAt)}. Il est masqué pour l’autre participant ; vous lisez le texte d’origine.
          </p>
        </Section>
      )}
    </aside>
  );
}
