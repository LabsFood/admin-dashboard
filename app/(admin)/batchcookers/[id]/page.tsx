"use client";

import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  CalendarRange,
  ClipboardList,
  FileText,
  IdCard,
  LayoutList,
  MapPin,
  RotateCw,
  UtensilsCrossed,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import InfoPopover from "@/components/ui/InfoPopover";
import WriteToUserButton from "@/components/admin/WriteToUserButton";
import ChefTransactions from "@/components/money/ChefTransactions";
import { cn } from "@/lib/utils";
import { useChefApplication } from "@/lib/api/admin";
import { CHEF_STATE_HELP, CHEF_STATE_LABEL, CHEF_STATE_TONE, useAdminChef } from "@/lib/api/chefs";
import BlocageCompte, { titreBlocage } from "@/components/admin/protection/BlocageCompte";
import { ChefLegalPanel } from "@/components/legal/ContractPanels";
import { ApiError } from "@/lib/api/client";
import DeleteAccountButton from "@/components/admin/DeleteAccountButton";
import PhotoDeProfil from "@/components/admin/PhotoDeProfil";
import ChefAgendaEtArgent from "@/components/admin/ChefAgendaEtArgent";
import { adminErrorMessage } from "@/lib/api/errors";
import type { Onglet } from "@/components/admin/batchcooker/libelles";
import { Compteur } from "@/components/admin/batchcooker/Blocs";
import { LienConnexion, MiseEnLigne } from "@/components/admin/batchcooker/MiseEnLigne";
import OrigineClients from "@/components/admin/batchcooker/OrigineClients";
import PalierChip from "@/components/admin/batchcooker/PalierChip";
import { Palier } from "@/components/admin/batchcooker/Palier";
import { StatutsSap } from "@/components/admin/batchcooker/StatutsSap";
import { Profil, ProfilSansCandidature } from "@/components/admin/batchcooker/Profil";
import { Contenu, Prestations, Vitrine } from "@/components/admin/batchcooker/Contenu";

export default function BatchCookerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // `id` est l'identifiant de la page batch cooker (`chefProfile.id`), celui que
  // portent les liens de la liste, des candidatures et des autres écrans.
  const { id } = use(params);
  const router = useRouter();
  const chef = useAdminChef(id);
  // Le dossier vient de la candidature, quand il y en a une.
  const app = useChefApplication(chef.data?.application?.id);
  const [onglet, setOnglet] = useState<Onglet>("profil");

  // Cette fiche s'ouvrait autrefois avec l'identifiant de la candidature. Un
  // ancien lien ou un favori ne trouve donc pas de batch cooker : on regarde si
  // c'est une candidature, et on renvoie vers la bonne adresse.
  const introuvable = chef.error instanceof ApiError && chef.error.status === 404;
  const ancienLien = useChefApplication(introuvable ? id : undefined);
  const cible = ancienLien.data?.chefProfileId;
  useEffect(() => {
    if (cible) router.replace(`/batchcookers/${cible}`);
  }, [cible, router]);

  if (chef.isPending || (introuvable && (ancienLien.isPending || cible))) {
    return (
      <SkeletonGroup className="space-y-4">
        <div className="card h-32 p-4">
          <Skeleton className="h-full rounded-[10px]" />
        </div>
        <div className="card h-96 p-4">
          <Skeleton className="h-full rounded-[10px]" />
        </div>
      </SkeletonGroup>
    );
  }

  if (chef.isLoadingError || !chef.data) {
    return (
      <section className="card mx-auto max-w-lg p-6 text-center">
        <p className="font-display text-lg font-bold text-navy">Fiche introuvable</p>
        <p className="mt-2 text-sm leading-relaxed text-ink-mid">
          {introuvable
            ? "Aucun batch cooker ne porte cet identifiant. Son compte a peut-être été supprimé."
            : adminErrorMessage(chef.error)}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button onClick={() => chef.refetch()} className="btn btn-outline btn-sm">
            <RotateCw className="h-3 w-3" /> Réessayer
          </button>
          <Link href="/batchcookers" className="btn btn-primary btn-sm">
            Le réseau
          </Link>
        </div>
      </section>
    );
  }

  const c = chef.data;
  const nom = c.displayName;
  const ville = c.city;

  return (
    <div className="space-y-6">
      <Link
        href="/batchcookers"
        className="inline-flex items-center gap-2 text-xs text-ink-mid hover:text-navy"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Le réseau
      </Link>

      {/* ── Qui c'est, et dans quel état ──────────────────────────────── */}
      <section className="card p-5 lg:p-6">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex min-w-0 items-start gap-4">
            <PhotoDeProfil
              userId={c.userId}
              nom={nom}
              url={c.avatarUrl}
              className="h-14 w-14 rounded-2xl text-base"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <h2 className="font-display text-xl font-bold leading-tight text-navy">
                  {nom}
                </h2>
                {c.tierLabel && (
                  <span className="flex items-center gap-1">
                    <PalierChip label={c.tierLabel} />
                    <InfoPopover label="À quoi sert le palier ?">
                      Il fixe la commission de ses prochaines réservations.
                    </InfoPopover>
                  </span>
                )}
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-soft">
                {ville && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {ville}
                  </span>
                )}
                <span>{c.email}</span>
                {c.phone && <span className="tabular-nums">{c.phone}</span>}
              </p>
              <p className="mt-1.5 font-mono text-xs uppercase tracking-[0.14em] text-ink-soft">
                {c.application?.reference ?? "Sans candidature"}
              </p>
              {c.regions.length > 0 && (
                <p className="mt-1.5 text-[12px] text-ink-mid">
                  Couvre : {c.regions.map((r) => r.label).join(" · ")}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <Badge tone={CHEF_STATE_TONE[c.state]} dot>
              {CHEF_STATE_LABEL[c.state]}
            </Badge>
            {c.application ? (
              <Link
                href={`/candidatures/${c.application.id}`}
                className="btn btn-outline btn-sm"
              >
                <FileText className="h-3 w-3" /> Le dossier et ses pièces
              </Link>
            ) : (
              <span className="text-xs text-ink-soft">Compte sans candidature</span>
            )}
            <WriteToUserButton userId={c.userId} />
          </div>
        </div>

        {c.state !== "online" && (
          <p
            className={cn(
              "mt-4 text-[13px] leading-relaxed",
              c.state === "suspended" ? "text-danger" : "text-[#8A6212]",
            )}
          >
            {c.blockedAt
              ? "Son compte est bloqué : il ne peut plus rien faire sur le site."
              : c.pausedAt
                ? "Il a mis son activité en pause. Lui seul peut la reprendre, depuis son espace."
                : CHEF_STATE_HELP[c.state]}
          </p>
        )}
        {c.reactivatedPendingReview && (
          <p className="mt-4 text-[13px] leading-relaxed text-[#8A6212]">
            En ligne sur un document de remplacement que personne n&apos;a encore relu.
          </p>
        )}

        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Compteur label="Plats publiés" valeur={c.counts.publishedDishes} />
          <Compteur label="Menus publiés" valeur={c.counts.publishedMenus} />
          <Compteur label="Prestations à venir" valeur={c.counts.upcomingBookings} />
          <Compteur label="Prestations réalisées" valeur={c.counts.completedBookings} />
        </dl>

        {c.reschedules12Months && (
          <p className="mt-3 flex flex-wrap items-center gap-1 text-[13px] text-ink-mid">
            Reports demandés et acceptés, 12 mois :{" "}
            <strong className="font-semibold text-navy tabular-nums">
              {c.reschedules12Months.standard} ordinaire
              {c.reschedules12Months.standard > 1 ? "s" : ""} · {c.reschedules12Months.late}{" "}
              tardif{c.reschedules12Months.late > 1 ? "s" : ""}
            </strong>
            <InfoPopover label="À quoi sert ce compteur ?">
              Les reports que ce batch cooker a demandés et que le client a acceptés. Un compteur
              pour l’équipe, sans effet automatique.
            </InfoPopover>
          </p>
        )}

        {c.isVerified && !c.pausedAt && !c.blockedAt && <MiseEnLigne chefProfileId={c.id} enLigne={c.isActive} />}

        {c.userId && <LienConnexion userId={c.userId} email={c.email} />}

        {c.tier && <Palier chefProfileId={c.id} actuel={c.tier} abonnement={c.subscription} pauseDepuis={c.pausedAt} />}

        {c.isVerified && (
          <StatutsSap
            chefProfileId={c.id}
            urssafActuel={c.urssafTiersPrestationStatus}
          />
        )}

        {c.userId && (
          <div className="hairline mt-4 border-t pt-4">
            <p className="text-[13px] font-semibold text-navy">{titreBlocage(c.blockedAt)}</p>
            <BlocageCompte
              userId={c.userId}
              nom={c.displayName ?? c.fullName ?? "ce batch cooker"}
              bloqueLe={c.blockedAt}
              motif={c.blockedReason}
              batchCooker
            />
          </div>
        )}

        {c.userId && (
          <div className="hairline mt-4 border-t pt-4">
            <p className="mb-1 text-[13px] font-semibold text-navy">
              Fermer ce compte
            </p>
            <p className="mb-3 max-w-prose text-xs leading-relaxed text-ink-soft">
              Définitif : le compte est supprimé et la personne ne peut plus se
              connecter. Impossible tant qu&apos;une réservation est ouverte.
            </p>
            <DeleteAccountButton
              userId={c.userId}
              nom={c.displayName ?? c.fullName ?? "ce batch cooker"}
              role="batch cooker"
              retourVers="/batchcookers"
            />
          </div>
        )}
      </section>

      {/* ── Onglets ───────────────────────────────────────────────────── */}
      <div
        role="tablist"
        aria-label="Fiche du batch cooker"
        className="hairline no-scrollbar inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border bg-paper p-1"
      >
        {(
          [
            { id: "profil", Icon: IdCard, label: "Profil" },
            { id: "plats", Icon: UtensilsCrossed, label: "Ses plats" },
            { id: "menus", Icon: LayoutList, label: "Ses menus" },
            { id: "vitrine", Icon: CalendarRange, label: "Sa vitrine" },
            { id: "prestations", Icon: ClipboardList, label: "Ses prestations" },
            { id: "transactions", Icon: Banknote, label: "Ses transactions" },
          ] as const
        ).map(({ id: tid, Icon, label }) => (
          <button
            key={tid}
            type="button"
            role="tab"
            aria-selected={onglet === tid}
            onClick={() => setOnglet(tid)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
              onglet === tid ? "bg-navy text-white" : "text-ink-mid hover:text-navy",
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {onglet === "profil" &&
        (app.data ? (
          <Profil app={app.data} chef={c} />
        ) : c.application && app.isPending ? (
          <SkeletonGroup>
            <div className="card h-64 p-4">
              <Skeleton className="h-full rounded-[10px]" />
            </div>
          </SkeletonGroup>
        ) : (
          <ProfilSansCandidature chef={c} />
        ))}
      {onglet === "plats" && <Contenu chefProfileId={c.id} genre="dish" />}
      {onglet === "menus" && <Contenu chefProfileId={c.id} genre="menu" />}
      {onglet === "vitrine" && <Vitrine chefProfileId={c.id} />}
      {onglet === "prestations" && <Prestations chefProfileId={c.id} />}
      {onglet === "transactions" && <ChefTransactions chefProfileId={c.id} />}

      {c.tier && <OrigineClients chefProfileId={c.id} tier={c.tier} />}

      <ChefLegalPanel identity={c.legalIdentity} />

      <ChefAgendaEtArgent
        chefProfileId={c.id}
        enLigne={Boolean(c.isActive && c.isVerified)}
      />
    </div>
  );
}
