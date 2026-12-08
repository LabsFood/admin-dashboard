"use client";

import InfoPopover from "@/components/ui/InfoPopover";
import { SAP_STATUS_HINT, sapStatusLabel } from "@/lib/sap-status";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { use, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, RotateCw, Users } from "lucide-react";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { cn, formatDate, initials } from "@/lib/utils";
import { useChefApplication } from "@/lib/api/admin";
import WriteToUserButton from "@/components/admin/WriteToUserButton";
import { PieceCard } from "@/components/admin/candidature/PieceCard";
import {
  DecisionsEnTete,
  VitrineCandidature,
} from "@/components/admin/candidature/Decisions";
import {
  DOC_ORDER,
  DOSSIER_STATUS_LABEL,
  LEGAL_FORM_LABEL,
  STATUS_LABEL,
  STATUS_TONE,
  SYSTEM_DOCS,
  WORK_STATUS_LABEL,
  formatSiret,
} from "@/components/admin/candidature/libelles";

/* ─────────────────────────────────────────────────────────────────────────────
   Dossier d'une candidature — `GET /admin/chef-applications/{id}`.

   Le détail ne reprend pas les champs calculés de la liste : ni `name`, ni
   `city`. Le nom se recompose depuis `identity`, la ville depuis `address`.
   Les libellés des pièces viennent de l'API et font foi sur notre table.

   Depuis le 06/12 (N° 3b) : l'en-tête est une carte avec les décisions, les
   pièces occupent la colonne large en grille de deux (à vérifier d'abord), et
   l'identité passe dans la colonne étroite.
   ───────────────────────────────────────────────────────────────────────────── */

/**
 * Clés que cette page sait rendre. Tout ce que l'API renvoie en plus est listé
 * en bas de l'écran : tant que le contrat n'est pas publié, c'est le dossier
 * lui-même qui nous apprend ce qu'il contient.
 */
const RENDERED_KEYS = new Set([
  "id",
  "reference",
  "status",
  "identity",
  "address",
  "interventionZones",
  "workAuthorization",
  "company",
  "consent",
  "submittedAt",
  "decidedAt",
  "chefProfileId",
  "dossierStatus",
  "canApprove",
  "documents",
  "refusal",
]);

export default function CandidatureDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data, isPending, isError, error, refetch } = useChefApplication(id);
  const [rawOpen, setRawOpen] = useState(false);

  if (isPending) {
    return (
      <SkeletonGroup className="space-y-4">
        <div className="card h-28 p-4">
          <Skeleton className="h-full rounded-[10px]" />
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="card h-80 p-4">
            <Skeleton className="h-full rounded-[10px]" />
          </div>
          <div className="card h-80 p-4">
            <Skeleton className="h-full rounded-[10px]" />
          </div>
        </div>
      </SkeletonGroup>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-lg bg-paper py-12">
        <EmptyState
          Icon={Users}
          title="Dossier introuvable"
          text={
            error instanceof Error
              ? error.message
              : "Cette candidature n'existe pas, ou le serveur n'a pas répondu."
          }
        />
        <div className="flex justify-center gap-2">
          <button onClick={() => refetch()} className="btn btn-navy">
            <RotateCw className="h-4 w-4" /> Réessayer
          </button>
          <Link href="/batchcookers?vue=candidatures" className="btn btn-outline">
            Toutes les candidatures
          </Link>
        </div>
      </div>
    );
  }

  const { identity, address, company, workAuthorization, interventionZones } = data;
  const fullName = `${identity.firstName} ${identity.lastName}`.trim();
  const documents = data.documents ?? [];
  const blockingLeft = documents.filter(
    (d) => d.family === "blocking" && d.status !== "valid",
  );
  const decided = data.status === "approved" || data.status === "rejected";

  // Les pièces à juger, triées : à vérifier, puis validées, puis manquantes.
  // Le mandat SEPA, produit par Lab’s Food, se lit à part.
  const pieces = documents
    .filter((d) => !SYSTEM_DOCS.has(d.type))
    .sort((a, b) => (DOC_ORDER[a.status] ?? 9) - (DOC_ORDER[b.status] ?? 9));
  const systeme = documents.filter((d) => SYSTEM_DOCS.has(d.type));
  const validees = pieces.filter((d) => d.status === "valid").length;
  const avancement = pieces.length ? Math.round((validees / pieces.length) * 100) : 0;

  // Champs présents dans la réponse mais pas encore à l'écran. Une valeur nulle
  // ou vide ne compte pas : elle n'apprend rien.
  const unrendered = Object.entries(data as unknown as Record<string, unknown>)
    .filter(([k, v]) => {
      if (RENDERED_KEYS.has(k)) return false;
      if (v == null) return false;
      if (Array.isArray(v)) return v.length > 0;
      if (typeof v === "object") return Object.keys(v as object).length > 0;
      return v !== "";
    })
    .map(([k, v]) => ({
      key: k,
      preview:
        typeof v === "object" ? (Array.isArray(v) ? "tableau" : "objet") : String(v),
    }));

  const sousTitre = [
    `Déposée le ${formatDate(data.submittedAt)}`,
    data.decidedAt ? `décidée le ${formatDate(data.decidedAt)}` : null,
    address.city,
    LEGAL_FORM_LABEL[company.legalForm] ?? null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="space-y-5">
      <Link
        href="/batchcookers?vue=candidatures"
        className="inline-flex items-center gap-2 text-xs text-ink-mid hover:text-navy"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Toutes les candidatures
      </Link>

      {/* ── En-tête : qui, où en est le dossier, les décisions ─────────── */}
      <header className="card flex flex-wrap items-center justify-between gap-5 px-6 py-5">
        <div className="flex min-w-0 items-center gap-4">
          <span
            aria-hidden
            className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-navy text-base font-bold text-white"
          >
            {initials(fullName)}
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-terra-ink">
              Candidature batch cooker · {data.reference}
            </p>
            <h1 className="mt-1 font-display text-[26px] font-bold leading-tight text-navy">
              {fullName}
            </h1>
            <p className="mt-1 text-[13px] text-ink-mid tabular-nums">{sousTitre}</p>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
              <Link
                href={`/batchcookers/${data.chefProfileId}`}
                className="text-xs font-semibold text-terra-ink underline-offset-4 hover:underline"
              >
                Voir le profil batch cooker
              </Link>
              {data.userId && <WriteToUserButton userId={data.userId} />}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-3">
          <Badge tone={STATUS_TONE[data.status]}>{STATUS_LABEL[data.status]}</Badge>
          {!decided && (
            <DecisionsEnTete
              appId={data.id}
              canApprove={data.canApprove}
              documents={documents}
            />
          )}
        </div>
      </header>

      {/* ── Ce qui empêche d'approuver ─────────────────────────────────── */}
      {!decided && (
        <section
          className={cn(
            "rounded-lg px-5 py-4",
            data.canApprove ? "bg-success-soft" : "bg-warning-soft",
          )}
        >
          <p className="text-sm font-semibold text-navy">
            {data.canApprove
              ? "Ce dossier peut être validé."
              : blockingLeft.length > 0
                ? `Validation impossible : ${blockingLeft.length} pièce${blockingLeft.length > 1 ? "s" : ""} obligatoire${blockingLeft.length > 1 ? "s" : ""} non validée${blockingLeft.length > 1 ? "s" : ""}.`
                : "Validation impossible en l’état."}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink-mid">
            Dossier{" "}
            <span className="font-semibold text-navy">
              {DOSSIER_STATUS_LABEL[data.dossierStatus] ?? data.dossierStatus}
            </span>
            {blockingLeft.length > 0 && <> — {blockingLeft.map((d) => d.label).join(", ")}.</>}{" "}
            La validation reste refusée tant que la pièce d’identité et le justificatif
            d’immatriculation ne sont pas validés.
          </p>
        </section>
      )}

      {data.refusal?.reason && (
        <section className="rounded-lg bg-danger-soft px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-danger">
            Motif du refus, lu par le candidat
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink">{data.refusal.reason}</p>
          {data.refusal.allowReapplyAfter && (
            <p className="mt-2 text-xs text-ink-mid">
              Peut recandidater à partir du {formatDate(data.refusal.allowReapplyAfter)}
            </p>
          )}
        </section>
      )}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* ── Les pièces ───────────────────────────────────────────────── */}
        <section className="card px-6 py-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-navy">Pièces du dossier</h2>
            <p className="text-xs font-medium text-ink-soft">À vérifier d’abord</p>
          </div>
          {pieces.length > 0 && (
            <div className="mb-4 mt-3.5 flex items-center gap-3.5">
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={pieces.length}
                aria-valuenow={validees}
                aria-label="Pièces validées"
                className="h-2 flex-1 overflow-hidden rounded-full bg-cream-deep/60"
              >
                <div className="h-full bg-navy" style={{ width: `${avancement}%` }} />
              </div>
              <p className="text-[13px] font-semibold text-ink tabular-nums">
                {validees} pièce{validees > 1 ? "s" : ""} sur {pieces.length} validée
                {validees > 1 ? "s" : ""}
              </p>
            </div>
          )}

          {pieces.length > 0 ? (
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {pieces.map((doc) => (
                <PieceCard key={doc.type} doc={doc} appId={data.id} />
              ))}
            </ul>
          ) : (
            <p className="mt-3 rounded-lg bg-cream-soft px-4 py-6 text-center text-sm text-ink-soft">
              Aucune pièce déposée pour ce dossier.
            </p>
          )}

          {systeme.map((d) => (
            <p key={d.type} className="mt-3.5 text-xs leading-relaxed text-ink-soft">
              {d.label}{" "}
              {d.version > 0
                ? `signé${d.submittedAt ? ` le ${formatDate(d.submittedAt)}` : ""}`
                : "pas encore signé"}{" "}
              (pièce produite par Lab’s Food, rien à juger).
            </p>
          ))}
        </section>

        {/* ── Ce qui a été déclaré ─────────────────────────────────────── */}
        <aside className="space-y-5 lg:sticky lg:top-6">
          <section className="card space-y-5 px-5 py-5">
            <Block title="Identité et adresse">
              <Row label="Nom" value={fullName} />
              <Row label="Email" value={identity.email} mono />
              <Row label="Téléphone" value={identity.phone} mono />
              <Row
                label="Adresse"
                value={[
                  address.street,
                  address.line2,
                  [address.postcode, address.city].filter(Boolean).join(" "),
                ]
                  .filter(Boolean)
                  .join(", ")}
              />
            </Block>

            <Block title="Activité">
              <Row
                label="Statut"
                value={LEGAL_FORM_LABEL[company.legalForm] ?? company.legalForm}
              />
              <Row
                label="SIRET"
                value={company.siret ? formatSiret(company.siret) : undefined}
                mono
              />
              <Row
                label={
                  <span className="inline-flex items-center gap-1">
                    Statut SAP
                    <InfoPopover label="Qu’est-ce que le statut SAP ?">{SAP_STATUS_HINT}</InfoPopover>
                  </span>
                }
                value={sapStatusLabel(company.sap)}
              />
            </Block>

            <Block title="Autorisation de travail">
              <Row
                label="Situation"
                value={WORK_STATUS_LABEL[workAuthorization.status] ?? workAuthorization.status}
              />
              <Row label="Précision" value={workAuthorization.details || undefined} />
            </Block>

            {interventionZones.length > 0 && (
              <section>
                <h2 className="mb-2 font-display text-[17px] font-bold text-navy">
                  Zones d’intervention
                </h2>
                <ul className="space-y-2 border-t border-[rgba(0,35,75,0.08)] pt-2.5">
                  {interventionZones.map((z, i) => (
                    <li key={z.regionCode ?? i} className="text-sm">
                      <span className="font-semibold text-navy">
                        {z.regionLabel ?? z.regionCode}
                      </span>
                      <span className="block text-xs text-ink-mid tabular-nums">
                        {z.scope === "cities" && z.cities.length > 0
                          ? z.cities.map((c) => c.name).join(", ")
                          : "Toute la région"}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <Block title="Consentement">
              <Row
                label="Confidentialité"
                value={data.consent.privacyPolicy ? "Acceptée" : "Refusée"}
              />
              <Row label="Conditions" value={data.consent.terms ? "Acceptées" : "Refusées"} />
              <Row label="Horodatage" value={formatDate(data.consent.acceptedAt)} />
            </Block>
          </section>

          {decided && (
            <section className="card px-5 py-5">
              <VitrineCandidature
                chefProfileId={data.chefProfileId}
                approuve={data.status === "approved"}
              />
            </section>
          )}
        </aside>
      </div>

      {/* ── Ce que l'API renvoie et qu'on n'affiche pas encore ─────────── */}
      {unrendered.length > 0 && (
        <section className="rounded-lg bg-warning-soft px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#9A6E15] tabular-nums">
            {unrendered.length} champ{unrendered.length > 1 ? "s" : ""} non affiché
            {unrendered.length > 1 ? "s" : ""}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink-mid">
            L&apos;API renvoie ces champs, l&apos;écran ne les rend pas encore.
          </p>
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {unrendered.map(({ key, preview }) => (
              <li
                key={key}
                className="rounded-full bg-paper px-2.5 py-1 font-mono text-xs text-navy"
              >
                {key}
                <span className="ml-1.5 text-ink-soft">{preview}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ── Réponse brute ──────────────────────────────────────────────── */}
      <section>
        <button
          type="button"
          onClick={() => setRawOpen((v) => !v)}
          aria-expanded={rawOpen}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-mid hover:text-navy"
        >
          <ChevronDown
            className={cn("h-3.5 w-3.5 transition-transform", rawOpen && "rotate-180")}
          />
          Réponse brute de l’API
        </button>
        {rawOpen && (
          <pre className="mt-3 max-h-96 overflow-auto rounded-lg bg-navy p-4 font-mono text-xs leading-relaxed text-white/80">
            {JSON.stringify(data, null, 2)}
          </pre>
        )}
      </section>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 font-display text-[17px] font-bold text-navy">{title}</h2>
      <dl className="space-y-2.5 border-t border-[rgba(0,35,75,0.08)] pt-3">{children}</dl>
    </section>
  );
}

function Row({ label, value, mono }: { label: ReactNode; value?: string; mono?: boolean }) {
  if (!value) return null;
  return (
    <div className="flex items-baseline justify-between gap-4 text-sm">
      <dt className="shrink-0 text-xs text-ink-soft">{label}</dt>
      <dd
        className={cn(
          "min-w-0 text-right leading-snug text-navy",
          mono && "font-mono text-[12px]",
        )}
      >
        {value}
      </dd>
    </div>
  );
}
