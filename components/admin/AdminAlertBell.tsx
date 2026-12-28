"use client";

import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Bell, CheckCircle2, Clock } from "lucide-react";
import Drawer from "@/components/ui/Drawer";
import { cn, formatDateLong } from "@/lib/utils";
import { useChefApplicationCounts, useChefApplications } from "@/lib/api/admin";
import { useAdminAttention } from "@/lib/api/attention";
import { useReviewQueue } from "@/lib/api/moderation";
import { centimes } from "@/lib/api/money";
import { usePaymentIncidents } from "@/lib/api/payment-incidents";
import { useDueCancellationCharges } from "@/lib/api/bookings";
import { usePayoutsSummary } from "@/lib/api/payouts";

/* ─────────────────────────────────────────────────────────────────────────────
   La cloche : ce qui attend une décision de l'équipe.

   Ses compteurs sont permanents, ce sont eux qui disent s'il y a du travail. Si
   une file ne répond pas, la cloche la nomme : « rien à traiter » n'est écrit
   que lorsque toutes ont répondu.
   ───────────────────────────────────────────────────────────────────────────── */

/** La cloche se relit toutes les 5 minutes, sans recharger la page. */
const RELECTURE = { refetchInterval: 5 * 60_000 };
// Montée sur chaque page : sans délai, chaque retour sur l'onglet recomptait ces files.
// Une décision prise dans la console les recompte tout de suite, sans attendre.
const FRAIS = { staleTime: 5 * 60_000 };
/** Cinq lignes au plus d'un coup, les plus urgentes d'abord. */
const VISIBLES = 5;

type Tone = "urgent" | "todo";

interface Alerte {
  id: string;
  tone: Tone;
  title: string;
  detail: string;
  href: string;
  cta: string;
}

const TONES: Record<Tone, { Icon: typeof Bell; texte: string; fond: string; bord: string }> = {
  urgent: {
    Icon: AlertTriangle,
    texte: "text-danger",
    fond: "bg-danger-soft",
    bord: "border-danger/25",
  },
  todo: {
    Icon: Clock,
    texte: "text-[#8A6212]",
    fond: "bg-warning-soft",
    bord: "border-warning/35",
  },
};

const pluriel = (n: number, un: string, plusieurs: string) => (n === 1 ? un : `${n} ${plusieurs}`);

/**
 * Ce qui attend une décision ou une relecture, et l'argent qui a une échéance.
 * Le reste de la console se consulte, il ne s'accumule pas.
 */
function useAdminAlerts() {
  // `limit: 1` : on ne veut que `meta.total`, pas les lignes.
  const aDecider = useChefApplications({ status: "submitted", limit: 1, ...FRAIS });
  // La file et les batch cookers déjà approuvés (un renouvellement), qui n'y sont plus.
  const aCompleter = useChefApplicationCounts(FRAIS);
  const aRelire = useReviewQueue({ review: "pending", limit: 1, ...FRAIS });
  const versements = usePayoutsSummary(RELECTURE);
  // Frais d'annulation suspendus par un motif grave : sans réponse, la carte est débitée.
  const fraisDus = useDueCancellationCharges(RELECTURE);
  const remboursements = usePaymentIncidents("open", RELECTURE);
  const attente = useAdminAttention(RELECTURE);

  /** Chaque lecture, et ce qu'elle laisse dans l'ombre si elle échoue. */
  const lectures = [
    { q: attente, files: "signalements, demandes, courses, URSSAF et CESU" },
    { q: fraisDus, files: "frais d’annulation" },
    { q: remboursements, files: "remboursements" },
    { q: versements, files: "versements" },
    { q: aDecider, files: "candidatures" },
    { q: aCompleter, files: "pièces à vérifier" },
    { q: aRelire, files: "publications" },
  ];

  const out: Alerte[] = [];
  const ajoute = (n: number | undefined, a: (n: number) => Alerte) => {
    if (n && n > 0) out.push(a(n));
  };

  const motifs = (fraisDus.data ?? [])
    .filter((c) => c.holdUntil)
    .sort((a, b) => a.holdUntil!.localeCompare(b.holdUntil!));
  const [premier] = motifs;
  if (premier) {
    out.push({
      id: "fees:held",
      tone: "urgent",
      title:
        motifs.length === 1
          ? `Motif grave à vérifier · ${premier.booking.reference ?? "réservation"}`
          : `${motifs.length} motifs graves à vérifier`,
      detail: `Frais d’annulation suspendus : sans dispense, la carte est débitée le ${formatDateLong(premier.holdUntil!)}${motifs.length > 1 ? " pour le premier" : ""}.`,
      href: `/reservations/${premier.booking.id}`,
      cta: "Lire le motif",
    });
  }

  const nRembourses = remboursements.data?.openCount ?? 0;
  if (nRembourses > 0) {
    out.push({
      id: "incidents:open",
      tone: "urgent",
      title:
        nRembourses === 1
          ? "1 remboursement ou contestation à régulariser"
          : `${nRembourses} remboursements ou contestations à régulariser`,
      detail:
        "Une réponse à la banque, un avoir à émettre ou une part de batch cooker à récupérer.",
      href: "/transactions?volet=remboursements",
      cta: "Régulariser",
    });
  }

  const v = versements.data;
  if (v && v.lateChefs > 0) {
    out.push({
      id: "payouts:late",
      tone: "urgent",
      title: `${v.lateChefs} versement${v.lateChefs > 1 ? "s" : ""} en retard`,
      detail: `${centimes(v.lateCents)} reçus depuis plus de 2 jours ouvrés et pas encore versés.`,
      href: v.nextChefProfileId
        ? `/transactions?volet=versements&chef=${v.nextChefProfileId}`
        : "/transactions?volet=versements",
      cta: "Verser",
    });
  }
  if (v && v.payableChefs > 0) {
    out.push({
      id: "payouts:payable",
      tone: "todo",
      title: `${v.payableChefs} batch cooker${v.payableChefs > 1 ? "s" : ""} à verser · ${centimes(v.payableCents)}`,
      detail: "Argent reçu et rapproché, versement pas encore fait.",
      href: "/transactions?volet=versements",
      cta: "Ouvrir les versements",
    });
  }

  const nDecider = aDecider.data?.meta?.total ?? 0;
  if (nDecider > 0) {
    out.push({
      id: "cand:submitted",
      tone: nDecider > 5 ? "urgent" : "todo",
      title: `${nDecider} candidature${nDecider > 1 ? "s" : ""} attend${nDecider > 1 ? "ent" : ""} une décision`,
      detail:
        "La file est rangée du dossier le plus ancien au plus récent : commencez par le haut.",
      href: "/batchcookers?vue=candidatures",
      cta: "Ouvrir la file",
    });
  }

  const dansLaFile = aCompleter.data?.pendingDocuments ?? 0;
  const nPieces = dansLaFile + (aCompleter.data?.approvedWithPendingDocuments ?? 0);
  if (nPieces > 0) {
    out.push({
      id: "cand:pending-docs",
      tone: "todo",
      title: `${nPieces} dossier${nPieces > 1 ? "s" : ""} avec des pièces à vérifier`,
      detail: "Des pièces ont été déposées et personne ne les a encore validées ni refusées.",
      // Seulement des batch cookers approuvés : leurs cartes portent les pièces.
      href: dansLaFile > 0 ? "/batchcookers?vue=candidatures" : "/batchcookers",
      cta: "Vérifier les pièces",
    });
  }

  const nRelire = aRelire.data?.meta?.total ?? 0;
  if (nRelire > 0) {
    out.push({
      id: "moderation:pending",
      tone: nRelire > 20 ? "urgent" : "todo",
      title: `${nRelire} publication${nRelire > 1 ? "s" : ""} à relire`,
      detail: "Des plats et des menus sont en ligne sans que personne les ait regardés.",
      href: "/moderation",
      cta: "Relire",
    });
  }

  const a = attente.data;
  ajoute(a?.openIssues, (n) => ({
    id: "issues:open",
    tone: "urgent",
    title: pluriel(
      n,
      "1 session signalée par un batch cooker",
      "sessions signalées par des batch cookers",
    ),
    detail:
      "Client absent, annulation demandée ou autre problème : à vous de dire ce qu’il en est.",
    href: "/signalements",
    cta: "Décider",
  }));
  ajoute(a?.contestedGroceryLines, (n) => ({
    id: "groceries:contested",
    tone: "urgent",
    title: pluriel(n, "1 ligne de courses contestée", "lignes de courses contestées"),
    detail:
      "Un client conteste un achat : tant que ce n’est pas tranché, le règlement des courses attend.",
    href: "/transactions?volet=courses",
    cta: "Trancher",
  }));
  ajoute(a?.groceryDisputes, (n) => ({
    id: "groceries:disputes",
    tone: "urgent",
    title: pluriel(
      n,
      "1 contestation bancaire sur des courses",
      "contestations bancaires sur des courses",
    ),
    detail: "Dites qui la supporte, ou enregistrez la somme récupérée.",
    href: "/transactions?volet=courses",
    cta: "Traiter",
  }));
  ajoute(a?.urssafRefused, (n) => ({
    id: "urssaf:refused",
    tone: "urgent",
    title: pluriel(n, "1 session refusée par l’URSSAF", "sessions refusées par l’URSSAF"),
    detail: "Rien n’a été payé depuis : le client doit la régler autrement.",
    href: "/urssaf?vue=demandes",
    cta: "Voir le refus",
  }));
  ajoute(a?.quotesNeedingChef, (n) => ({
    id: "quotes:needs-chef",
    tone: "urgent",
    title: pluriel(n, "1 demande sans batch cooker", "demandes sans batch cooker"),
    detail: "Personne ne peut y répondre tant qu’un batch cooker n’est pas choisi.",
    href: "/demandes?filtre=a_attribuer",
    cta: "Attribuer",
  }));
  ajoute(a?.urssafRegistrationsFailed, (n) => ({
    id: "urssaf:registrations",
    tone: "todo",
    title: pluriel(n, "1 inscription à l’URSSAF en échec", "inscriptions à l’URSSAF en échec"),
    detail: "Sans inscription, le client ne peut pas utiliser l’avance immédiate.",
    href: "/urssaf?vue=clients",
    cta: "Voir l’erreur",
  }));
  ajoute(a?.cesuToConfirm, (n) => ({
    id: "cesu:declared",
    tone: "todo",
    title: pluriel(n, "1 CESU à confirmer", "CESU à confirmer"),
    detail: "Le client l’a déclaré, la réception n’est pas encore confirmée.",
    href: "/transactions?volet=cesu",
    cta: "Ouvrir les CESU",
  }));

  return {
    // `sort` est stable : à urgence égale, l'ordre ci-dessus reste.
    alerts: out.sort((x, y) => Number(x.tone === "todo") - Number(y.tone === "todo")),
    // Une file lente ne cache pas celles qui ont déjà quelque chose à dire.
    loading: out.length === 0 && lectures.some(({ q }) => q.isPending),
    /** Les files qui n'ont pas répondu, nommées. */
    muettes: lectures.filter(({ q }) => q.isError).map(({ files }) => files),
    toutesMuettes: lectures.every(({ q }) => q.isError),
    relire: () => lectures.forEach(({ q }) => void q.refetch()),
  };
}

export function AdminAlertBell() {
  const [open, setOpen] = useState(false);
  const [toutes, setToutes] = useState(false);
  const { alerts, loading, muettes, toutesMuettes, relire } = useAdminAlerts();
  const n = alerts.length;
  const incomplet = muettes.length > 0;
  const visibles = toutes ? alerts : alerts.slice(0, VISIBLES);
  const reste = alerts.length - VISIBLES;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setToutes(false);
          relire();
        }}
        aria-label={
          loading
            ? "Notifications"
            : n > 0
              ? `Notifications : ${n} à traiter${incomplet ? ", liste incomplète" : ""}`
              : incomplet
                ? "Notifications : des files ne répondent pas"
                : "Notifications : rien à traiter"
        }
        className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[rgba(0,35,75,0.1)] bg-paper text-navy transition-colors hover:border-terra"
      >
        <Bell className="h-4 w-4" aria-hidden />
        {!loading && n === 0 && incomplet && (
          <span
            aria-hidden
            className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-warning px-1 text-[9px] font-bold text-navy"
          >
            !
          </span>
        )}
        {!loading && n > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 tabular-nums text-[9px] font-bold text-white">
            {n > 9 ? "9+" : n}
          </span>
        )}
      </button>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        eyebrow="Console"
        title="À traiter"
        footer={
          <p className="text-xs leading-relaxed text-ink-soft">
            Ces files sont recomptées à chaque ouverture.
          </p>
        }
      >
        {loading ? (
          <SkeletonGroup className="space-y-2">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-20 rounded-md" />
            ))}
          </SkeletonGroup>
        ) : (
          <>
            {incomplet && (
              <div className="mb-2 flex items-start gap-2 rounded-md bg-danger-soft p-3.5 text-[13px] leading-relaxed text-danger">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <div>
                  <p>
                    {toutesMuettes
                      ? "Les files ne répondent pas : ce panneau ne peut rien affirmer pour l’instant."
                      : `Liste incomplète. Ne répondent pas : ${muettes.join(" ; ")}.`}
                  </p>
                  <button
                    type="button"
                    onClick={relire}
                    className="mt-1.5 text-xs font-semibold underline underline-offset-2"
                  >
                    Réessayer
                  </button>
                </div>
              </div>
            )}
            {alerts.length === 0 && !incomplet && (
              <div className="flex flex-col items-center px-4 py-12 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-md bg-success-soft text-success">
                  <CheckCircle2 className="h-6 w-6" aria-hidden />
                </span>
                <p className="mt-4 font-display text-base font-bold text-navy">
                  Les files sont vides
                </p>
                <p className="mt-1 max-w-xs text-sm leading-relaxed text-ink-soft">
                  Rien n’attend de décision de l’équipe pour l’instant.
                </p>
              </div>
            )}
            <ul className="space-y-2">
              {visibles.map((a) => {
                const t = TONES[a.tone];
                return (
                  <li key={a.id}>
                    <Link
                      href={a.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-start gap-3 rounded-md border p-3.5 transition-colors hover:brightness-[0.98]",
                        t.fond,
                        t.bord,
                      )}
                    >
                      <t.Icon className={cn("mt-0.5 h-4 w-4 shrink-0", t.texte)} aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold leading-snug text-navy">
                          {a.title}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-ink-mid">
                          {a.detail}
                        </span>
                        <span
                          className={cn(
                            "mt-2 inline-flex items-center gap-1 text-xs font-semibold",
                            t.texte,
                          )}
                        >
                          {a.cta}
                          <ArrowRight className="h-3 w-3" aria-hidden />
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            {!toutes && reste > 0 && (
              <button
                type="button"
                onClick={() => setToutes(true)}
                className="btn btn-outline btn-sm mt-3 w-full"
              >
                Autres ({reste})
              </button>
            )}
          </>
        )}
      </Drawer>
    </>
  );
}
