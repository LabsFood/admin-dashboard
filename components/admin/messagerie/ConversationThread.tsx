"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef } from "react";
import { ArrowLeft, EyeOff } from "lucide-react";
import { ThreadSkeleton } from "@/components/admin/InboxSkeleton";
import { AlertBanner } from "@/components/uistacks/alert-banner";
import { Button } from "@/components/uistacks/button";
import { useToast } from "@/components/ui/Toaster";
import { formatDateLong } from "@/lib/utils";
import {
  flattenMessages,
  messagingErrorText,
  useAdminMessages,
  useDismissFlag,
  type AdminConversation,
} from "@/lib/api/messaging";
import Composer from "./Composer";
import { PeopleAvatars, PeopleNames, peopleOf } from "./ConversationPeople";
import ThreadMessages from "./ThreadMessages";

/**
 * Un fil vu par l'équipe : le texte tel qu'il a été écrit, jour par jour, les
 * messages qui ont déclenché le signalement encadrés, et de quoi répondre.
 *
 * À monter avec `key={conversation.id}` : le brouillon appartient à un fil.
 */
export default function ConversationThread({
  conversation,
  onBack,
  onMarkUnread,
  markingUnread,
}: {
  conversation: AdminConversation;
  onBack: () => void;
  /** Fils support seulement : le fil redevient non lu pour l'équipe, et se ferme. */
  onMarkUnread?: () => void;
  markingUnread?: boolean;
}) {
  const toast = useToast();
  const isSupport = conversation.type === "support";
  const people = peopleOf(conversation);
  const dismissFlag = useDismissFlag();

  const messagesQuery = useAdminMessages(conversation.id);
  const messages = flattenMessages(messagesQuery.data);

  const scroller = useRef<HTMLDivElement>(null);
  const lastId = messages[messages.length - 1]?.id;
  const firstId = messages[0]?.id;
  const heightBefore = useRef(0);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lastId]);

  // Page plus ancienne ajoutée en haut : on garde sous les yeux ce qu'on lisait.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el && heightBefore.current) {
      el.scrollTop += el.scrollHeight - heightBefore.current;
      heightBefore.current = 0;
    }
  }, [firstId]);

  const b = conversation.booking;

  return (
    <div className="flex min-h-0 flex-col">
      <header className="border-b border-[rgba(0,35,75,0.07)] px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            aria-label="Retour aux conversations"
            className="hit flex h-9 w-9 items-center justify-center rounded-full bg-cream-soft text-navy lg:hidden"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <PeopleAvatars people={people} />
          <div className="min-w-0 flex-1">
            <PeopleNames people={people} />
            <p className="truncate text-xs text-ink-soft">
              {isSupport ? (
                [
                  conversation.supportUser?.role === "chef" ? "Batch cooker" : "Client",
                  conversation.supportUser?.email,
                ]
                  .filter(Boolean)
                  .join(" · ")
              ) : b ? (
                <>
                  Prestation{" "}
                  <Link href={`/reservations/${b.id}`} className="font-semibold text-navy hover:underline">
                    {b.reference ?? "sans référence"}
                  </Link>{" "}
                  · {formatDateLong(b.startsAt).replace(/ \d{4}$/, "")}
                </>
              ) : (
                "Aucune prestation en cours"
              )}
            </p>
          </div>
          {isSupport && onMarkUnread && (
            <Button
              variant="outline"
              size="sm"
              leadingIcon={<EyeOff />}
              loading={markingUnread}
              onClick={onMarkUnread}
            >
              Marquer non lu
            </Button>
          )}
        </div>

        {conversation.contactFlaggedAt && (
          <AlertBanner
            className="mt-2.5"
            variant="warning"
            title="Un numéro ou un e-mail a été détecté dans cette conversation."
            action={{
              label: dismissFlag.isPending ? "Classement…" : "Classer le signalement",
              onClick: () =>
                dismissFlag.mutate(conversation.id, {
                  onSuccess: () => toast.success("Signalement classé"),
                  onError: (error) => toast.error("Signalement non classé", messagingErrorText(error)),
                }),
            }}
          />
        )}
      </header>

      <div
        ref={scroller}
        className="scroll-thin min-h-0 flex-1 space-y-2 overflow-y-auto bg-cream-soft px-5 py-4"
      >
        {messagesQuery.hasNextPage && (
          <div className="text-center">
            <Button
              variant="secondary"
              size="xs"
              loading={messagesQuery.isFetchingNextPage}
              onClick={() => {
                heightBefore.current = scroller.current?.scrollHeight ?? 0;
                void messagesQuery.fetchNextPage();
              }}
            >
              Messages précédents
            </Button>
          </div>
        )}
        {messagesQuery.isPending && <ThreadSkeleton className="bg-transparent p-0" />}
        {messagesQuery.isError && (
          <p role="alert" className="py-8 text-center text-sm text-ink-soft">
            La conversation n&apos;a pas pu être chargée.{" "}
            <button onClick={() => messagesQuery.refetch()} className="font-semibold text-navy underline">
              Réessayer
            </button>
          </p>
        )}
        {messagesQuery.isSuccess && messages.length === 0 && (
          <p className="py-8 text-center text-sm text-ink-soft">Aucun message. Écrivez le premier.</p>
        )}
        <ThreadMessages messages={messages} conversation={conversation} />
      </div>

      <Composer conversation={conversation} />
    </div>
  );
}
