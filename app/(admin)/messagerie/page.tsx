"use client";

import {
  InboxPageSkeleton,
  InboxRowsSkeleton,
  ThreadSkeleton,
} from "@/components/admin/InboxSkeleton";
import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import ConversationRow from "@/components/admin/messagerie/ConversationRow";
import ConversationThread from "@/components/admin/messagerie/ConversationThread";
import ThreadDetail from "@/components/admin/messagerie/ThreadDetail";
import { EmptyState } from "@/components/uistacks/empty-state";
import { SearchInput } from "@/components/uistacks/search-input";
import { Tabs } from "@/components/uistacks/tabs";
import { useToast } from "@/components/ui/Toaster";
import { useDebounced } from "@/lib/use-debounced";
import { cn } from "@/lib/utils";
import {
  messagingErrorText,
  useAdminConversation,
  useAdminConversationCounts,
  useAdminConversations,
  useAdminMarkRead,
  useAdminMarkUnread,
  useKeepThreadFresh,
  type AdminConversation,
  type InboxFilter,
} from "@/lib/api/messaging";

/* ─────────────────────────────────────────────────────────────────────────────
   Messagerie.

   Trois vues sur les mêmes conversations : la boîte support (ce à quoi l'équipe
   doit répondre), les fils entre clients et batch cookers (lecture et
   intervention), et la file des signalements (un numéro ou un email détecté).

   Le fil ouvert est dans l'URL (`?c=<id>`) : un lien vers une conversation
   l'ouvre même si elle n'est pas dans la vue affichée. À droite, sur grand
   écran, le détail du fil (prestation, personnes, signalement) se rabat ; le
   choix est gardé d'une visite à l'autre.
   ───────────────────────────────────────────────────────────────────────────── */

const EMPTY: Record<InboxFilter, { title: string; text: string }> = {
  support: {
    title: "Boîte support vide",
    text: "Les messages envoyés à l’équipe par les clients et les batch cookers arrivent ici.",
  },
  pairs: {
    title: "Aucune conversation",
    text: "Les fils entre clients et batch cookers apparaissent dès le premier message.",
  },
  flagged: {
    title: "Aucun signalement",
    text: "Une conversation est signalée quand un numéro ou un e-mail y est détecté.",
  },
};

/** La carte liste + fil + détail : partagée avec le squelette pour qu'il ait la même taille. */
const CARTE = "card grid h-[calc(100vh-15rem)] min-h-120 grid-cols-1 overflow-hidden lg:grid-cols-[300px_1fr]";

// Le détail rabattu, gardé dans le navigateur.
const DETAIL_KEY = "lf:messagerie:detail-rabattu";
const listeners = new Set<() => void>();
const detailStore = {
  subscribe: (cb: () => void) => {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
  get: () => (typeof window !== "undefined" && localStorage.getItem(DETAIL_KEY) === "1"),
  set: (v: boolean) => {
    localStorage.setItem(DETAIL_KEY, v ? "1" : "0");
    listeners.forEach((l) => l());
  },
};

/** Le nom, l'e-mail et la référence de prestation : ce qu'on tape pour retrouver un fil. */
function haystack(c: AdminConversation): string {
  return [
    c.supportUser?.name,
    c.supportUser?.email,
    c.client?.name,
    c.client?.email,
    c.chef?.name,
    c.chef?.email,
    c.booking?.reference,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export default function MessageriePage() {
  return (
    // `useSearchParams` impose une frontière Suspense.
    <Suspense fallback={<InboxPageSkeleton cardClassName={CARTE} tabs={3} search />}>
      <Messagerie />
    </Suspense>
  );
}

function Messagerie() {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const selectedId = useSearchParams().get("c");

  const [filter, setFilter] = useState<InboxFilter>("support");
  const [query, setQuery] = useState("");
  const collapsed = useSyncExternalStore(detailStore.subscribe, detailStore.get, () => false);

  // Trouvé tout de suite dans la liste affichée, puis par l'API parmi toutes les conversations.
  const needle = query.trim().toLowerCase();
  const searched = useDebounced(needle, 250);
  const conversations = useAdminConversations(filter, searched);
  const counts = useAdminConversationCounts();
  const markRead = useAdminMarkRead();
  const markUnread = useAdminMarkUnread();

  const list = conversations.data?.data ?? [];
  // Le fil ouvert peut ne pas être dans la vue courante (lien direct, autre onglet).
  const fetched = useAdminConversation(
    selectedId && !list.some((c) => c.id === selectedId) ? selectedId : null,
  );
  const active =
    list.find((c) => c.id === selectedId) ?? (selectedId ? fetched.data : null) ?? null;

  useKeepThreadFresh(active);

  const select = (id: string | null) =>
    router.replace(id ? `${pathname}?c=${id}` : pathname, { scroll: false });

  // Ouvrir un fil support, ou y recevoir un message pendant qu'il est ouvert,
  // c'est le lire — pour toute l'équipe, la boîte étant partagée.
  const marked = useRef<string | null>(null);
  useEffect(() => {
    if (!active || active.type !== "support" || active.unreadCount === 0) return;
    const stamp = `${active.id}:${active.lastMessageAt}`;
    if (marked.current === stamp) return;
    marked.current = stamp;
    markRead.mutate(active.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `markRead` change à chaque rendu
  }, [active?.id, active?.unreadCount, active?.lastMessageAt]);

  // « À reprendre plus tard » : le fil se ferme, sinon l'ouvrir le relirait aussitôt.
  const onMarkUnread = (id: string) =>
    markUnread.mutate(id, {
      onSuccess: () => {
        marked.current = null;
        select(null);
        toast.success("Conversation marquée non lue");
      },
      onError: (error) => toast.error("Conversation non marquée", messagingErrorText(error)),
    });

  const answered = searched === needle && !conversations.isPlaceholderData;
  const filtered = answered ? list : list.filter((c) => haystack(c).includes(needle));

  return (
    <div className="space-y-4">
      <Tabs
        variant="pill"
        size="sm"
        label="Vues de la messagerie"
        value={filter}
        onValueChange={(v) => setFilter(v as InboxFilter)}
        items={[
          { value: "support", label: "Support", count: counts.data?.unread || undefined },
          { value: "pairs", label: "Clients ↔ batch cookers" },
          { value: "flagged", label: "Signalements", count: counts.data?.flagged || undefined },
        ]}
      />

      <div
        className={cn(
          CARTE,
          active && (collapsed ? "xl:grid-cols-[300px_1fr_52px]" : "xl:grid-cols-[300px_1fr_260px]"),
        )}
      >
        {/* Liste des conversations */}
        <div
          className={cn(
            "flex min-h-0 flex-col border-r border-[rgba(0,35,75,0.07)]",
            active && "hidden lg:flex",
          )}
        >
          <div className="border-b border-[rgba(0,35,75,0.07)] p-3">
            <SearchInput
              size="sm"
              value={query}
              onValueChange={setQuery}
              placeholder="Nom, e-mail ou référence…"
              aria-label="Rechercher une conversation"
              // ⌘K ouvre déjà la palette de commandes de la console ; pas d'historique ici.
              shortcut={false}
              maxRecent={0}
            />
          </div>

          {conversations.isPending || (!answered && filtered.length === 0) ? (
            <InboxRowsSkeleton />
          ) : conversations.isLoadingError ? (
            <div className="flex flex-1 items-center p-4">
              <EmptyState
                size="sm"
                variant="error"
                headingAs="h3"
                title="Les conversations n’ont pas pu être chargées"
                description="Rien n’a été perdu. Réessayez dans un instant."
                primaryAction={{
                  label: "Réessayer",
                  loading: conversations.isFetching,
                  onClick: () => void conversations.refetch(),
                }}
              />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-1 items-center p-4">
              {needle ? (
                <EmptyState
                  size="sm"
                  variant="no-results"
                  headingAs="h3"
                  title="Aucune conversation trouvée"
                  description="Essayez un autre nom, une adresse e-mail ou une référence."
                  primaryAction={{ label: "Effacer la recherche", onClick: () => setQuery("") }}
                />
              ) : (
                <EmptyState
                  size="sm"
                  variant="first-use"
                  headingAs="h3"
                  title={EMPTY[filter].title}
                  description={EMPTY[filter].text}
                />
              )}
            </div>
          ) : (
            <ul className="scroll-thin flex-1 overflow-y-auto">
              {filtered.map((c) => (
                <li key={c.id}>
                  <ConversationRow
                    conversation={c}
                    active={c.id === active?.id}
                    onSelect={() => select(c.id)}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Conversation et détail */}
        {active ? (
          <>
            <ConversationThread
              key={active.id}
              conversation={active}
              onBack={() => select(null)}
              onMarkUnread={active.type === "support" ? () => onMarkUnread(active.id) : undefined}
              markingUnread={markUnread.isPending}
            />
            <ThreadDetail
              conversation={active}
              collapsed={collapsed}
              onToggle={() => detailStore.set(!collapsed)}
            />
          </>
        ) : selectedId && fetched.isPending ? (
          <ThreadSkeleton className="hidden lg:block" />
        ) : (
          <div className="hidden items-center justify-center p-6 lg:flex">
            <EmptyState
              size="sm"
              headingAs="h3"
              title="Choisissez une conversation"
              description="Le fil, la prestation et les personnes s’afficheront ici."
            />
          </div>
        )}
      </div>
    </div>
  );
}
