"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AlertTriangle, Check, ChevronDown, Copy, FileText, X } from "lucide-react";

import Badge, { type BadgeTone } from "@/components/ui/Badge";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toaster";
import {
  BANK_STATUS_LABEL,
  useBankAccountDocumentUrl,
  useChefBankAccount,
  useDecideBankAccount,
  useRevealBankAccount,
  type AdminBankAccount,
  type BankAccountStatus,
} from "@/lib/api/bank-accounts";
import { adminErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";

/*
 * Le RIB de l'entreprise du batch cooker, dans la fiche Versements (MajorD 02/12).
 *
 * Accordéon : fermé quand le RIB est vérifié, ouvert d'office quand il attend
 * une vérification. Il se referme sur un clic ailleurs ou avec Échap. Ouvert, il
 * demande l'IBAN complet à l'API (lecture tracée) pour le copier dans la banque,
 * et l'oublie à la fermeture.
 *
 * La vérification : l'API contrôle seule la clé IBAN, le pays du BIC, le
 * titulaire contre la raison sociale et le compte du mandat ; l'admin compare le
 * document à l'IBAN saisi. Au virement, la banque vérifie encore le nom du
 * bénéficiaire (vérification du bénéficiaire SEPA).
 */

const TON: Record<BankAccountStatus, BadgeTone> = {
  missing: "neutral",
  pending: "warning",
  verified: "success",
  rejected: "danger",
};

const groupe = (iban: string) => iban.replace(/(.{4})(?=.)/g, "$1 ");

export default function BlocRib({ chefProfileId }: { chefProfileId: string }) {
  const compte = useChefBankAccount(chefProfileId);
  const c = compte.data;

  if (compte.isPending) return <Skeleton className="mt-4 h-11 w-full" />;
  if (compte.isLoadingError) {
    return (
      <p className="mt-4 text-xs text-ink-soft">
        RIB indisponible : {adminErrorMessage(compte.error)}
      </p>
    );
  }
  if (!c || c.status === "missing") {
    return (
      <p className="mt-4 rounded-md border border-cream-deep bg-cream-soft px-3 py-2.5 text-[13px] text-ink-mid">
        <span className="font-semibold text-navy">RIB de l&apos;entreprise</span> · aucun RIB
        déposé. Le batch cooker peut le déposer dans son espace, page Rémunération.
      </p>
    );
  }
  // `key` : un autre statut (après une décision) repart de son état d'ouverture.
  return <Accordeon key={c.status} chefProfileId={chefProfileId} compte={c} />;
}

function Accordeon({
  chefProfileId,
  compte: c,
}: {
  chefProfileId: string;
  compte: AdminBankAccount;
}) {
  const toast = useToast();
  const bloc = useRef<HTMLDivElement>(null);
  const corps = useId();
  const [ouvert, setOuvert] = useState(c.status === "pending");
  const [refus, setRefus] = useState<string | null>(null);
  const [copie, setCopie] = useState<string | null>(null);
  const revele = useRevealBankAccount(chefProfileId, ouvert);
  const documentUrl = useBankAccountDocumentUrl();
  const decider = useDecideBankAccount();

  const fermer = useCallback(() => setOuvert(false), []);

  useEffect(() => {
    if (!ouvert || refus !== null) return;
    const ailleurs = (e: PointerEvent) => {
      const cible = e.target as Node | null;
      if (!cible || bloc.current?.contains(cible)) return;
      if (cible instanceof Element && cible.closest('[role="dialog"], [role="status"]')) return;
      fermer();
    };
    const echap = (e: KeyboardEvent) => {
      if (e.key === "Escape") fermer();
    };
    document.addEventListener("pointerdown", ailleurs);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("pointerdown", ailleurs);
      document.removeEventListener("keydown", echap);
    };
  }, [ouvert, refus, fermer]);

  const copier = async (quoi: string, valeur: string) => {
    try {
      await navigator.clipboard.writeText(valeur);
      setCopie(quoi);
      setTimeout(() => setCopie(null), 1500);
    } catch {
      toast.error("Copie impossible", "Sélectionnez le texte à la main.");
    }
  };

  const voirDocument = () =>
    documentUrl.mutate(chefProfileId, {
      onSuccess: ({ url }) => window.open(url, "_blank", "noopener,noreferrer"),
      onError: (e) => toast.error("Document indisponible", adminErrorMessage(e)),
    });

  const valider = () =>
    decider.mutate(
      { chefProfileId, decision: "verify" },
      {
        onSuccess: () => toast.success("RIB validé", "Les virements peuvent partir vers ce compte."),
        onError: (e) => toast.error("Validation refusée", adminErrorMessage(e)),
      },
    );

  const refuser = () => {
    if (!refus?.trim()) return;
    decider.mutate(
      { chefProfileId, decision: "reject", reason: refus.trim() },
      {
        onSuccess: () => {
          setRefus(null);
          toast.success("RIB refusé", "Le batch cooker a reçu le motif par e-mail.");
        },
      },
    );
  };

  const k = c.checks;
  const r = revele.data;

  return (
    <div ref={bloc} className="mt-4 rounded-md border border-cream-deep bg-cream-soft">
      <div
        onClick={(e) => {
          if ((e.target as Element).closest("button")) return;
          setOuvert((o) => !o);
        }}
        className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5"
      >
        <span className="text-[13px] font-semibold text-navy">RIB de l&apos;entreprise</span>
        <Badge tone={TON[c.status]} dot>
          {BANK_STATUS_LABEL[c.status]}
        </Badge>
        <span className="font-mono text-xs text-ink-mid">
          {c.ibanCountry} •••• {c.ibanLast4}
        </span>
        <button
          type="button"
          onClick={() => setOuvert((o) => !o)}
          aria-expanded={ouvert}
          aria-controls={corps}
          aria-label={ouvert ? "Replier le RIB" : "Ouvrir le RIB"}
          className="hit ml-auto flex h-7 w-7 items-center justify-center rounded-md text-ink-soft hover:text-navy"
        >
          <ChevronDown className={cn("h-4 w-4", ouvert && "rotate-180")} />
        </button>
      </div>

      <div id={corps} hidden={!ouvert} className="border-t border-cream-deep px-3 pb-3 pt-2">
        {ouvert && (
          <>
            <dl className="text-[13px]">
              <Ligne label="Titulaire">
                <span className="font-semibold text-navy">{c.holderName}</span>
              </Ligne>
              <Ligne label="IBAN">
                {revele.isPending ? (
                  <Skeleton className="h-4 w-56" />
                ) : r ? (
                  <Copiable
                    valeur={groupe(r.iban)}
                    copie={copie === "iban"}
                    onCopy={() => copier("iban", r.iban)}
                    label="Copier l’IBAN"
                  />
                ) : (
                  <span className="text-xs text-ink-soft">
                    {adminErrorMessage(revele.error)}
                  </span>
                )}
              </Ligne>
              <Ligne label="BIC">
                <Copiable
                  valeur={c.bic ?? ""}
                  copie={copie === "bic"}
                  onCopy={() => copier("bic", c.bic ?? "")}
                  label="Copier le BIC"
                />
              </Ligne>
              <Ligne label="Document">
                <button
                  type="button"
                  onClick={voirDocument}
                  disabled={documentUrl.isPending}
                  className="btn btn-sm btn-outline"
                >
                  <FileText className="h-3.5 w-3.5" /> {c.document?.fileName ?? "Voir le RIB"}
                </button>
              </Ligne>
            </dl>

            {k && (
              <div className="mt-2 border-t border-cream-deep pt-2">
                <p className="text-xs font-semibold text-navy">Contrôles automatiques</p>
                <ul className="mt-1 space-y-0.5 text-xs leading-relaxed text-ink-mid">
                  <Controle ok>Clé IBAN valide</Controle>
                  <Controle ok={k.bicMatchesCountry}>
                    {k.bicMatchesCountry
                      ? "BIC du même pays que l’IBAN"
                      : "BIC d’un autre pays que l’IBAN : à vérifier sur le document"}
                  </Controle>
                  <Controle ok={k.holder === "match" ? true : k.holder === "mismatch" ? false : null}>
                    {k.holder === "match"
                      ? `Titulaire = raison sociale${k.legalName ? ` (${k.legalName})` : ""}`
                      : k.holder === "mismatch"
                        ? `Titulaire différent de la raison sociale${k.legalName ? ` (${k.legalName})` : ""}`
                        : "Raison sociale non renseignée dans la fiche légale : comparez à la main"}
                  </Controle>
                  {k.sameAsMandate !== null && (
                    <Controle ok={k.sameAsMandate ? true : null}>
                      {k.sameAsMandate
                        ? "Même compte que le mandat de prélèvement"
                        : `Autre compte que celui du mandat (•••• ${k.mandateIbanLast4}) : normal si la banque a changé`}
                    </Controle>
                  )}
                </ul>
              </div>
            )}

            {c.status === "pending" && (
              <>
                <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                  À vérifier à l&apos;œil : l&apos;IBAN du document est celui saisi, et le
                  document vient bien d&apos;une banque.
                </p>
                <div className="mt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRefus("")}
                    className="btn btn-sm btn-outline"
                  >
                    Refuser…
                  </button>
                  <button
                    type="button"
                    onClick={valider}
                    disabled={decider.isPending}
                    className="btn btn-sm btn-navy"
                  >
                    Valider le RIB
                  </button>
                </div>
              </>
            )}
            {c.status === "rejected" && c.rejectionReason && (
              <p className="mt-2 text-xs leading-relaxed text-ink-mid">
                Refusé : <span className="whitespace-pre-line">{c.rejectionReason}</span>. Le
                batch cooker doit en déposer un nouveau.
              </p>
            )}
            {c.status === "verified" && (
              <p className="mt-2 text-xs text-ink-soft">
                Validé
                {c.decidedAt ? ` le ${new Date(c.decidedAt).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })}` : ""}.
                Chaque lecture de l&apos;IBAN est tracée.
              </p>
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        open={refus !== null}
        onClose={() => setRefus(null)}
        onConfirm={refuser}
        title="Refuser le RIB"
        lead="Le batch cooker reçoit ce motif par e-mail et doit déposer un nouveau RIB."
        confirmLabel="Refuser le RIB"
        tone="danger"
        pending={decider.isPending}
        error={decider.isError ? adminErrorMessage(decider.error) : null}
      >
        <label className="block text-xs font-semibold text-ink-mid">
          Motif (lu tel quel)
          <textarea
            value={refus ?? ""}
            onChange={(e) => setRefus(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="Ex. : le titulaire du RIB n’est pas votre entreprise."
            className="input-base mt-1 w-full text-sm"
          />
        </label>
      </ConfirmDialog>
    </div>
  );
}

function Ligne({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-9 items-center justify-between gap-4 py-1">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="min-w-0 text-right">{children}</dd>
    </div>
  );
}

function Copiable({
  valeur,
  copie,
  onCopy,
  label,
}: {
  valeur: string;
  copie: boolean;
  onCopy: () => void;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="font-mono text-[13px] font-semibold text-navy">{valeur}</span>
      <button
        type="button"
        onClick={onCopy}
        aria-label={label}
        className="btn btn-sm btn-outline h-7 px-2"
      >
        {copie ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
    </span>
  );
}

/** ok : vert ; false : rouge ; null : à regarder, sans être une erreur. */
function Controle({ ok, children }: { ok: boolean | null; children: React.ReactNode }) {
  const Icone = ok === true ? Check : ok === false ? X : AlertTriangle;
  return (
    <li className="flex items-start gap-1.5">
      <Icone
        className={cn(
          "mt-0.5 h-3.5 w-3.5 shrink-0",
          ok === true ? "text-success" : ok === false ? "text-danger" : "text-[#8A6212]",
        )}
      />
      <span>{children}</span>
    </li>
  );
}
