"use client";

import { useRouter } from "next/navigation";
import { Loader2, MessageCircle, Plus } from "lucide-react";
import { useToast } from "@/components/ui/Toaster";
import { cn } from "@/lib/utils";
import {
  messagingErrorText,
  useOpenSupportConversation,
} from "@/lib/api/messaging";

/**
 * « Écrire » à un client ou à un batch cooker depuis sa fiche.
 *
 * Ouvre son fil support — celui qu'il a peut-être déjà avec l'équipe, sinon un
 * nouveau — puis y conduit. C'est le seul moyen pour l'équipe d'écrire la
 * première : la boîte support ne liste que les fils qui ont déjà un message.
 *
 * `primary` est l'action principale de la fiche client ; `nouveau`, le petit bouton
 * de sa carte Messages quand aucun fil n'existe ; `link` tient dans une ligne de
 * tableau ou un en-tête.
 */
export default function WriteToUserButton({
  userId,
  variant = "link",
  className,
}: {
  /** `users.id` du compte, pas l'identifiant Clerk. */
  userId: string;
  variant?: "primary" | "nouveau" | "link";
  className?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const open = useOpenSupportConversation();

  const start = () =>
    open.mutate(userId, {
      onSuccess: (conversation) => router.push(`/messagerie?c=${conversation.id}`),
      onError: (error) =>
        toast.error("Conversation non ouverte", messagingErrorText(error)),
    });

  const Icon = open.isPending ? Loader2 : MessageCircle;

  if (variant !== "link") {
    const nouveau = variant === "nouveau";
    const Premier = nouveau && !open.isPending ? Plus : Icon;
    return (
      <button
        type="button"
        onClick={start}
        disabled={open.isPending}
        className={cn(
          "btn min-h-10 disabled:opacity-70",
          nouveau ? "btn-sm btn-outline" : "btn-primary",
          className,
        )}
      >
        <Premier className={cn("h-4 w-4", open.isPending && "animate-spin")} aria-hidden />
        {nouveau ? "Nouveau message" : "Envoyer un message"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={start}
      disabled={open.isPending}
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-semibold text-terra-ink underline-offset-4 hover:underline disabled:opacity-60",
        className,
      )}
    >
      <Icon className={cn("h-3.5 w-3.5", open.isPending && "animate-spin")} />
      Écrire
    </button>
  );
}
