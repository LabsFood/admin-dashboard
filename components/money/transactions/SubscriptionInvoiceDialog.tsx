"use client";

import { useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { AlertTriangle, FileText, FileUp, X } from "lucide-react";
import { useToast } from "@/components/ui/Toaster";
import { Avatar } from "@/components/uistacks/avatar";
import { Button } from "@/components/uistacks/button";
import { IconButton } from "@/components/uistacks/icon-button";
import { adminErrorMessage, errorFor } from "@/lib/api/errors";
import {
  SUBSCRIPTION_INVOICE_FIELD_ERRORS,
  useUploadSubscriptionInvoice,
  type SubscriptionInvoiceItem,
} from "@/lib/api/subscription-invoices";
import { cn } from "@/lib/utils";
import { Montant } from "./Montant";
import { nomDuMois } from "./outils";

const MAX_BYTES = 10 * 1024 * 1024;

/** Le jour de Paris, `AAAA-MM-JJ` : c'est lui que l'API compare. */
const jourParis = (d: Date) =>
  d.toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });

const taille = (octets: number) =>
  octets < 1024 * 1024
    ? `${Math.max(1, Math.round(octets / 1024))} Ko`
    : `${(octets / 1024 / 1024).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Mo`;

/**
 * Téléverser (ou remplacer) la facture d'un mois d'abonnement. Le montant n'est
 * pas saisi : c'est celui du paiement, rappelé pour qu'on le compare au PDF.
 */
export function SubscriptionInvoiceDialog({
  item,
  mois,
  onClose,
}: {
  item: SubscriptionInvoiceItem;
  /** `AAAA-MM`. */
  mois: string;
  onClose: () => void;
}) {
  const toast = useToast();
  const upload = useUploadSubscriptionInvoice();
  const choisir = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [survol, setSurvol] = useState(false);
  const [numero, setNumero] = useState("");
  const paye = jourParis(new Date(item.paidAt));
  const debut = item.periodStart ? jourParis(new Date(item.periodStart)) : paye;
  const [date, setDate] = useState(paye);
  const remplace = item.invoice !== null;

  const fichierInvalide = !file
    ? null
    : file.type !== "application/pdf"
      ? "Un PDF seulement."
      : file.size > MAX_BYTES
        ? "10 Mo au plus."
        : null;
  const pret = file !== null && !fichierInvalide && numero.trim() !== "" && date !== "";
  const champ = (f: "invoiceNumber" | "invoiceDate") => {
    const e = errorFor(upload.error, f);
    return e ? (SUBSCRIPTION_INVOICE_FIELD_ERRORS[e.code] ?? e.code) : null;
  };
  const erreurNumero = champ("invoiceNumber");
  const erreurDate = champ("invoiceDate");
  const erreurGenerale =
    upload.error && !erreurNumero && !erreurDate ? adminErrorMessage(upload.error) : null;

  /** Le refus portait sur l'ancienne valeur. */
  const corriger = () => upload.isError && upload.reset();

  const envoyer = () =>
    file &&
    upload.mutate(
      { id: item.id, file, invoiceNumber: numero.trim(), invoiceDate: date },
      {
        onSuccess: (r) => {
          toast.success(
            r.replaced ? "Facture remplacée" : "Facture téléversée",
            `${item.chefName} la trouve dans son espace, à côté de son relevé.`,
          );
          onClose();
        },
      },
    );

  return (
    <Dialog.Root open onOpenChange={(open) => !open && !upload.isPending && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-navy/50" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100vw-2rem)] max-w-[460px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg bg-paper p-6 shadow-[var(--shadow-overlay)] outline-none">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar name={item.chefName} tone="chef" size="md" />
              <div className="min-w-0">
                <Dialog.Title className="font-display text-lg font-bold leading-tight text-navy">
                  {remplace ? "Remplacer la facture" : "Téléverser la facture"}
                </Dialog.Title>
                <Dialog.Description className="truncate text-sm text-ink-mid">
                  {item.chefName}, {nomDuMois(mois)}
                </Dialog.Description>
              </div>
            </div>
            <IconButton
              aria-label="Fermer"
              variant="ghost"
              size="sm"
              disabled={upload.isPending}
              onClick={onClose}
            >
              <X />
            </IconButton>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 rounded-md bg-cream-soft px-3.5 py-2.5 text-sm">
            <span className="text-ink-mid">À vérifier sur le PDF</span>
            <Montant item={item} />
          </div>

          <input
            ref={choisir}
            type="file"
            accept="application/pdf"
            aria-label="PDF de la facture"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? file);
              // Le même fichier, corrigé, doit pouvoir être choisi à nouveau.
              e.target.value = "";
            }}
          />
          <div
            className="mt-4"
            onDragOver={(e) => {
              e.preventDefault();
              setSurvol(true);
            }}
            onDragLeave={() => setSurvol(false)}
            onDrop={(e) => {
              e.preventDefault();
              setSurvol(false);
              if (!upload.isPending) setFile(e.dataTransfer.files[0] ?? file);
            }}
          >
            {file ? (
              <div className="flex items-center gap-3 rounded-md p-3 shadow-[var(--shadow-control)]">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-cream-deep text-navy">
                  <FileText className="h-4 w-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-navy">{file.name}</p>
                  <p className="text-xs text-ink-soft">{taille(file.size)}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={upload.isPending}
                  onClick={() => choisir.current?.click()}
                >
                  Changer
                </Button>
              </div>
            ) : (
              <div
                className={cn(
                  "flex flex-col items-center rounded-md border border-dashed px-4 py-6 text-center",
                  survol
                    ? "border-navy bg-cream-deep"
                    : "border-[rgba(0,35,75,0.28)] bg-cream-soft",
                )}
              >
                <FileUp className="h-5 w-5 text-navy" aria-hidden />
                <p className="mt-2 text-sm font-semibold text-navy">Déposez le PDF ici</p>
                <p className="mb-3 text-xs text-ink-soft">PDF, 10 Mo au plus</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => choisir.current?.click()}
                >
                  Choisir un fichier
                </Button>
              </div>
            )}
            <Erreur texte={fichierInvalide} />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-ink-mid">
                Numéro
              </span>
              <input
                value={numero}
                onChange={(e) => {
                  setNumero(e.target.value);
                  corriger();
                }}
                maxLength={32}
                placeholder="FA-2026-0107"
                aria-invalid={erreurNumero !== null}
                className="input-base font-mono"
              />
              <Erreur texte={erreurNumero} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-ink-mid">
                Date de la facture
              </span>
              <input
                type="date"
                value={date}
                min={debut < paye ? debut : paye}
                max={jourParis(new Date())}
                onChange={(e) => {
                  setDate(e.target.value);
                  corriger();
                }}
                aria-invalid={erreurDate !== null}
                className="input-base"
              />
              <Erreur texte={erreurDate} />
            </label>
          </div>

          {erreurGenerale && (
            <p
              role="alert"
              className="mt-3 flex items-start gap-2 text-[13px] text-danger"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
              {erreurGenerale}
            </p>
          )}

          <div className="mt-5 flex justify-end gap-2">
            <Button variant="outline" disabled={upload.isPending} onClick={onClose}>
              Annuler
            </Button>
            <Button
              disabled={!pret}
              loading={upload.isPending}
              leadingIcon={<FileUp />}
              onClick={envoyer}
            >
              {remplace ? "Remplacer" : "Téléverser"}
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Erreur({ texte }: { texte: string | null }) {
  if (!texte) return null;
  return (
    <span role="alert" className="mt-1 block text-xs text-danger">
      {texte}
    </span>
  );
}
