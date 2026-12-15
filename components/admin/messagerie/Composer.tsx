"use client";

import { useRef, useState } from "react";
import { ChevronDown, Eye, FileText, Loader2, MessageSquareText, Paperclip, Send, X } from "lucide-react";
import { Button } from "@/components/uistacks/button";
import { IconButton } from "@/components/uistacks/icon-button";
import { Kbd, KbdCombo } from "@/components/uistacks/kbd";
import { Popover } from "@/components/uistacks/popover";
import { Textarea } from "@/components/uistacks/textarea";
import { useToast } from "@/components/ui/Toaster";
import {
  MAX_ATTACHMENTS,
  attachmentError,
  messagingErrorText,
  useAdminSendMessage,
  useAdminUploadAttachment,
  type AdminConversation,
  type AttachmentRef,
} from "@/lib/api/messaging";
import { PAIR_REPLIES, SUPPORT_REPLIES } from "./quick-replies";

interface PendingFile {
  key: string;
  file: File;
  ref?: AttachmentRef;
}

/**
 * La saisie : un champ qui s'agrandit avec le texte, les pièces jointes et les
 * réponses types, insérées là où se trouve le curseur.
 *
 * À monter avec `key={conversation.id}` (par le fil) : le brouillon et les
 * fichiers en cours appartiennent à un fil, pas à l'écran.
 */
export default function Composer({ conversation }: { conversation: AdminConversation }) {
  const toast = useToast();
  const isSupport = conversation.type === "support";
  const send = useAdminSendMessage(conversation.id);
  const upload = useAdminUploadAttachment(conversation.id);

  const [draft, setDraft] = useState("");
  const [files, setFiles] = useState<PendingFile[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  const uploading = files.some((f) => !f.ref);
  const canSend = (draft.trim().length > 0 || files.length > 0) && !uploading && !send.isPending;

  const firstName = (name?: string | null) => name?.split(/\s+/)[0];
  const placeholder = isSupport
    ? `Répondre à ${firstName(conversation.supportUser?.name) ?? "cette personne"}…`
    : "Intervenir dans la conversation…";

  /** Ajoute le texte au curseur, en gardant ce qui est déjà écrit autour. */
  const insert = (text: string) => {
    const el = field.current;
    const start = el?.selectionStart ?? draft.length;
    const end = el?.selectionEnd ?? draft.length;
    const before = draft.slice(0, start);
    const glue = before && !/\s$/.test(before) ? " " : "";
    const next = before + glue + text + draft.slice(end);
    setDraft(next.slice(0, 4000));
    requestAnimationFrame(() => {
      const pos = before.length + glue.length + text.length;
      el?.focus();
      el?.setSelectionRange(pos, pos);
    });
  };

  const addFiles = async (picked: File[]) => {
    const room = MAX_ATTACHMENTS - files.length;
    if (picked.length > room) toast.error(`${MAX_ATTACHMENTS} pièces jointes maximum par message.`);
    for (const file of picked.slice(0, Math.max(0, room))) {
      const refused = attachmentError(file);
      if (refused) {
        toast.error("Pièce jointe refusée", refused);
        continue;
      }
      const key = `${file.name}-${file.size}-${Date.now()}`;
      setFiles((current) => [...current, { key, file }]);
      try {
        const ref = await upload(file);
        setFiles((current) => current.map((f) => (f.key === key ? { ...f, ref } : f)));
      } catch (error) {
        setFiles((current) => current.filter((f) => f.key !== key));
        toast.error("Pièce jointe non envoyée", messagingErrorText(error));
      }
    }
  };

  const submit = () => {
    if (!canSend) return;
    send.mutate(
      { body: draft.trim(), attachments: files.map((f) => f.ref!) },
      {
        // Le brouillon n'est vidé qu'une fois le message accepté.
        onSuccess: () => {
          setDraft("");
          setFiles([]);
        },
        onError: (error) => toast.error("Message non envoyé", messagingErrorText(error)),
      },
    );
  };

  const replies = isSupport ? SUPPORT_REPLIES : PAIR_REPLIES;
  const names = [firstName(conversation.client?.name), firstName(conversation.chef?.name)]
    .filter(Boolean)
    .join(" et ");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="border-t border-[rgba(0,35,75,0.07)] p-3"
    >
      {!isSupport && (
        <p className="mb-2 flex items-center gap-1.5 text-xs text-ink-mid">
          <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden />
          Lu par {names || "le client et le batch cooker"}, signé «&nbsp;Lab’s Food&nbsp;». Votre
          intervention est journalisée.
        </p>
      )}

      {files.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2">
          {files.map((f) => (
            <li
              key={f.key}
              className="flex items-center gap-2 rounded-md bg-cream-soft px-2.5 py-1 text-xs text-ink-mid"
            >
              {f.ref ? <FileText className="h-3.5 w-3.5" /> : <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />}
              <span className="max-w-[160px] truncate">{f.file.name}</span>
              <button
                type="button"
                aria-label={`Retirer ${f.file.name}`}
                onClick={() => setFiles((current) => current.filter((x) => x.key !== f.key))}
                className="text-ink-soft hover:text-navy"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <input
        ref={fileInput}
        type="file"
        multiple
        hidden
        accept="application/pdf,image/jpeg,image/png,image/webp"
        onChange={(e) => {
          void addFiles(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      <Textarea
        ref={field}
        aria-label="Votre message"
        placeholder={placeholder}
        value={draft}
        onValueChange={setDraft}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        minRows={1}
        maxRows={6}
        maxLength={4000}
        counter={false}
        toolbar={
          <>
            <IconButton
              type="button"
              aria-label="Joindre un fichier"
              variant="ghost"
              size="sm"
              disabled={files.length >= MAX_ATTACHMENTS}
              onClick={() => fileInput.current?.click()}
            >
              <Paperclip />
            </IconButton>
            <Popover
              aria-label="Réponses types"
              placement="top"
              align="start"
              width={360}
              arrow={false}
              trigger={
                <Button type="button" variant="ghost" size="sm" leadingIcon={<MessageSquareText />} trailingIcon={<ChevronDown />}>
                  Réponses types
                </Button>
              }
            >
              {({ close }) => (
                <ul className="-m-1">
                  {replies.map((r) => (
                    <li key={r}>
                      <button
                        type="button"
                        onClick={() => {
                          insert(r);
                          close();
                        }}
                        className="w-full rounded-md px-2.5 py-2 text-left text-[13px] leading-snug text-ink hover:bg-cream-soft focus-visible:bg-cream-soft focus-visible:outline-none"
                      >
                        {r}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Popover>
          </>
        }
      />
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="hidden items-center gap-1.5 text-[11px] text-ink-soft sm:flex">
          <Kbd>Entrée</Kbd> pour envoyer, <KbdCombo keys={["Maj", "Entrée"]} /> pour aller à la ligne
        </p>
        <Button
          type="submit"
          size="sm"
          className="ml-auto"
          disabled={!canSend}
          loading={send.isPending}
          leadingIcon={<Send />}
        >
          Envoyer
        </Button>
      </div>
    </form>
  );
}
