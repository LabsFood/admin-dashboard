import { TriangleAlert } from "lucide-react";
import { Avatar } from "@/components/uistacks/avatar";
import { AvatarStack } from "@/components/uistacks/avatar-stack";
import { Badge } from "@/components/uistacks/badge";
import { bookingStatusText } from "@/lib/api/bookings";
import { cn } from "@/lib/utils";
import type { AdminConversation } from "@/lib/api/messaging";
import { shortDay, shortWhen } from "./dates";

const ROLE = { client: "Client", chef: "Batch cooker", support: "Lab’s Food" } as const;

/** « Julie M. » : le prénom et l'initiale du nom, pour que deux noms tiennent sur une ligne. */
function short(name: string): string {
  const [first, ...rest] = name.trim().split(/\s+/);
  const last = rest.at(-1);
  return last ? `${first} ${Array.from(last)[0]}.` : first;
}

/** Ce que dit la deuxième ligne : le rôle de la personne au support, la prestation d'un fil à deux. */
function subtitle(c: AdminConversation): string {
  if (c.type === "support") return c.supportUser ? ROLE[c.supportUser.role] : "Compte supprimé";
  const b = c.booking;
  if (!b) return "Sans prestation en cours";
  const ref = b.reference ?? "Prestation";
  return b.status === "completed" || b.status === "cancelled"
    ? `${ref} · ${bookingStatusText(b.status).toLowerCase()}`
    : `${ref} · ${shortDay(b.startsAt)}`;
}

/** « Vous : … » pour l'équipe, « Camille : … » dans un fil à deux. */
function preview(c: AdminConversation): string {
  const last = c.lastMessage;
  if (!last) return "Aucun message";
  const body = last.body || (last.attachments.length ? `📎 ${last.attachments[0].fileName}` : "Pièce jointe");
  if (last.senderRole === "support") return `Vous : ${body}`;
  if (c.type === "support") return body;
  const who = last.senderRole === "chef" ? c.chef?.name : c.client?.name;
  return who ? `${who.split(/\s+/)[0]} : ${body}` : body;
}

export function rowTitle(c: AdminConversation): string {
  if (c.type === "support") return c.supportUser?.name ?? "Compte supprimé";
  return `${short(c.client?.name ?? "Client")} ↔ ${short(c.chef?.name ?? "Batch cooker")}`;
}

export default function ConversationRow({
  conversation: c,
  active,
  onSelect,
}: {
  conversation: AdminConversation;
  active: boolean;
  onSelect: () => void;
}) {
  const unread = c.unreadCount > 0;
  const title = rowTitle(c);

  return (
    <button
      onClick={onSelect}
      aria-current={active ? "true" : undefined}
      className={cn(
        "flex w-full items-start gap-3 border-b border-[rgba(0,35,75,0.05)] px-4 py-3 text-left transition-colors",
        active
          ? "bg-terra-pale/35 shadow-[inset_3px_0_0_var(--color-terra)]"
          : "hover:bg-cream-soft",
      )}
    >
      {c.type === "support" ? (
        <Avatar
          name={c.supportUser?.name}
          tone={c.supportUser?.role === "chef" ? "chef" : "client"}
          size="md"
          aria-hidden
        />
      ) : (
        <span className="flex h-10 w-10 shrink-0 items-center" aria-hidden>
          <AvatarStack
            people={[
              { id: "client", name: c.client?.name ?? "Client", tone: "client" },
              { id: "chef", name: c.chef?.name ?? "Batch cooker", tone: "chef" },
            ]}
            size={24}
            spread={false}
          />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className={cn("truncate text-sm text-navy", unread ? "font-bold" : "font-semibold")}>
            {title}
          </p>
          <span className="flex shrink-0 items-center gap-1.5 text-xs tabular-nums text-ink-soft">
            {c.contactFlaggedAt && (
              <TriangleAlert className="h-3.5 w-3.5 text-[#8A6212]" aria-label="Signalée" />
            )}
            {c.lastMessageAt && shortWhen(c.lastMessageAt)}
          </span>
        </div>
        <p className="truncate text-xs text-ink-soft">{subtitle(c)}</p>
        <div className="mt-0.5 flex items-center gap-2">
          <p className={cn("min-w-0 flex-1 truncate text-xs", unread ? "text-ink-mid" : "text-ink-soft")}>
            {preview(c)}
          </p>
          {unread && (
            <Badge tone="accent" variant="solid" size="sm" aria-label={`${c.unreadCount} non lus`}>
              {c.unreadCount}
            </Badge>
          )}
        </div>
      </div>
    </button>
  );
}
