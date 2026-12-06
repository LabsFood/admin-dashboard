"use client";

import { useState } from "react";
import { Check, Eye, FileText, Loader2, X } from "lucide-react";
import Badge from "@/components/ui/Badge";
import ReasonDialog from "@/components/ui/ReasonDialog";
import SignedDocDialog, { type SignedDoc } from "@/components/admin/SignedDocDialog";
import { formatDate } from "@/lib/utils";
import { useDecideDocument, useDocumentDownload } from "@/lib/api/admin";
import type { ChefApplicationDocument } from "@/lib/api/types";
import {
  DOC_STATUS_LABEL,
  DOC_TONE,
  FAMILY_LABEL,
  SYSTEM_DOCS,
  formatSize,
} from "./libelles";

/**
 * Une pièce du dossier, en carte (06/12, N° 3b) : le fichier, son expiration,
 * l'aperçu et la décision sur place.
 */
export function PieceCard({ doc, appId }: { doc: ChefApplicationDocument; appId: string }) {
  const decide = useDecideDocument(appId);
  const download = useDocumentDownload(appId);
  const [refusing, setRefusing] = useState(false);
  const [preview, setPreview] = useState<SignedDoc | null>(null);

  // On ne décide que d'une pièce déposée : rien à juger sur un dossier vide.
  const deposited = doc.version > 0;
  const decidable = deposited && !SYSTEM_DOCS.has(doc.type);
  const busy = decide.isPending;

  const meta = [
    doc.fileName,
    doc.sizeBytes ? formatSize(doc.sizeBytes) : null,
    doc.submittedAt ? formatDate(doc.submittedAt) : null,
    doc.version > 1 ? `version ${doc.version}` : null,
  ].filter(Boolean);

  return (
    <li className="flex flex-col gap-3 rounded-[14px] border border-[rgba(0,35,75,0.10)] bg-white px-4 py-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 gap-2.5">
          <span
            aria-hidden
            className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] bg-cream text-navy"
          >
            <FileText className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold leading-snug text-ink">{doc.label}</p>
            <p className="mt-0.5 truncate text-xs leading-snug text-ink-soft tabular-nums">
              {meta.length > 0 ? meta.join(" · ") : "Aucun dépôt"}
            </p>
            {doc.expiresOn && (
              <p className="mt-1 text-xs text-ink-soft tabular-nums">
                Expire le {formatDate(doc.expiresOn)}
              </p>
            )}
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
              {FAMILY_LABEL[doc.family] ?? doc.family}
            </p>
            {doc.reason && (
              <p className="mt-1 text-xs leading-snug text-danger">{doc.reason}</p>
            )}
          </div>
        </div>
        <Badge className="shrink-0" tone={DOC_TONE[doc.status] ?? "neutral"}>
          {DOC_STATUS_LABEL[doc.status] ?? doc.status}
        </Badge>
      </div>

      {deposited ? (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={download.isPending}
            onClick={() => {
              // L'URL vit cinq minutes et chaque consultation est journalisée :
              // on la demande au clic, jamais en avance.
              setPreview({ label: doc.label, fileName: doc.fileName });
              download.mutate(doc.type, {
                // Refermée pendant l'appel : on ne la rouvre pas.
                onSuccess: (r) =>
                  setPreview((actuel) =>
                    actuel
                      ? { label: doc.label, url: r.url, fileName: doc.fileName, mimeType: r.mimeType }
                      : null,
                  ),
              });
            }}
            className="btn btn-outline btn-sm"
          >
            {download.isPending ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Eye className="h-3 w-3" />
            )}
            Aperçu
          </button>

          {decidable && doc.status !== "valid" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => decide.mutate({ type: doc.type, decision: "valid" })}
              className="btn btn-navy btn-sm"
            >
              {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
              Valider
            </button>
          )}

          {decidable && doc.status !== "rejected" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => setRefusing(true)}
              className="btn btn-sm border border-[rgba(0,35,75,0.16)] text-terra-ink hover:bg-terra-pale/40"
            >
              <X className="h-3 w-3" /> Refuser
            </button>
          )}
        </div>
      ) : (
        <p className="text-xs text-ink-soft">En attente du batch cooker</p>
      )}

      <SignedDocDialog
        doc={preview}
        loading={download.isPending}
        error={download.isError}
        onClose={() => setPreview(null)}
      />

      <ReasonDialog
        open={refusing}
        onClose={() => setRefusing(false)}
        title={`Refuser « ${doc.label} »`}
        lead="Le candidat lit ce motif mot pour mot et dépose une nouvelle version. Dites ce qui ne va pas et ce qu'il faut envoyer."
        placeholder="L'extrait date de plus de 3 mois. Merci d'envoyer un avis de situation récent."
        confirmLabel="Refuser la pièce"
        pending={decide.isPending}
        error={decide.isError ? "Le refus n'a pas été enregistré." : null}
        onConfirm={(reason) =>
          decide.mutate(
            { type: doc.type, decision: "rejected", reason },
            { onSuccess: () => setRefusing(false) },
          )
        }
      />
    </li>
  );
}
