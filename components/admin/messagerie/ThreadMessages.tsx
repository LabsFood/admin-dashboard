import { Fragment } from "react";
import { TriangleAlert } from "lucide-react";
import { Badge } from "@/components/uistacks/badge";
import { cn, formatTime } from "@/lib/utils";
import type { AdminConversation, AdminMessage } from "@/lib/api/messaging";
import ConversationAttachments from "./ConversationAttachments";
import { dayKey, dayLabel } from "./dates";

const ROLE_LABEL = { client: "Client", chef: "Batch cooker", support: "Lab’s Food" } as const;

/** Qui a écrit : « Julie Martin · Client », « Lab’s Food · Marie ». */
function author(m: AdminMessage): string {
  if (m.senderRole === "support") {
    return m.senderName ? `Lab’s Food · ${m.senderName}` : "Lab’s Food";
  }
  return m.senderName ? `${m.senderName} · ${ROLE_LABEL[m.senderRole]}` : ROLE_LABEL[m.senderRole];
}

/** Pour qui la coordonnée détectée est masquée : l'autre participant du fil. */
function maskedFor(m: AdminMessage, c: AdminConversation): string {
  const other = m.senderRole === "chef" ? c.client?.name : m.senderRole === "client" ? c.chef?.name : null;
  const first = other?.split(/\s+/)[0];
  return first ? `Coordonnées détectées, masquées pour ${first}` : "Coordonnées détectées, masquées pour l’autre participant";
}

/**
 * Les messages d'un fil, jour par jour. L'auteur n'est écrit qu'au premier
 * message d'une suite : la même personne qui écrit trois fois d'affilée ne se
 * présente qu'une fois.
 */
export default function ThreadMessages({
  messages,
  conversation,
}: {
  messages: AdminMessage[];
  conversation: AdminConversation;
}) {
  const now = new Date();
  return (
    <>
      {messages.map((m, i) => {
        const prev = messages[i - 1];
        const newDay = !prev || dayKey(prev.createdAt) !== dayKey(m.createdAt);
        const sameAuthor =
          !newDay && prev.senderRole === m.senderRole && prev.senderName === m.senderName;
        return (
          <Fragment key={m.id}>
            {newDay && (
              <div className="flex items-center gap-3 py-1" role="separator">
                <span className="h-px flex-1 bg-[rgba(0,35,75,0.08)]" />
                <span className="text-xs font-semibold text-ink-soft">{dayLabel(m.createdAt, now)}</span>
                <span className="h-px flex-1 bg-[rgba(0,35,75,0.08)]" />
              </div>
            )}
            <Bubble
              message={m}
              conversation={conversation}
              author={sameAuthor ? null : author(m)}
            />
          </Fragment>
        );
      })}
    </>
  );
}

function Bubble({
  message: m,
  conversation,
  author,
}: {
  message: AdminMessage;
  conversation: AdminConversation;
  author: string | null;
}) {
  const fromTeam = m.senderRole === "support";
  return (
    <div className={cn("flex", fromTeam ? "justify-end" : "justify-start")}>
      <div className="max-w-[75%]">
        {author && (
          <p className={cn("mb-1 text-xs text-ink-soft", fromTeam && "text-right")}>{author}</p>
        )}
        <div
          className={cn(
            "rounded-2xl px-3.5 py-2 text-sm leading-relaxed shadow-sm",
            author && (fromTeam ? "rounded-br-md" : "rounded-bl-md"),
            fromTeam
              ? "bg-navy text-white"
              : m.senderRole === "chef"
                ? "bg-terra-pale/60 text-navy"
                : "bg-paper text-navy",
            m.contactDetected && "ring-1 ring-warning",
          )}
        >
          {m.body && <p className="whitespace-pre-wrap break-words">{m.body}</p>}
          <ConversationAttachments
            conversationId={conversation.id}
            attachments={m.attachments}
            fromTeam={fromTeam}
            className={m.body ? "mt-2" : undefined}
          />
        </div>
        <p className={cn("mt-0.5 text-[11px] tabular-nums text-ink-soft", fromTeam && "text-right")}>
          {formatTime(m.createdAt)}
        </p>
        {m.contactDetected && (
          <div className="mt-1">
            <Badge tone="warning" size="sm" icon={<TriangleAlert />}>
              {maskedFor(m, conversation)}
            </Badge>
          </div>
        )}
      </div>
    </div>
  );
}
