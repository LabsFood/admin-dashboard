"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, RotateCw } from "lucide-react";
import DeleteAccountButton from "@/components/admin/DeleteAccountButton";
import { ArchiveDates } from "@/components/admin/clients/Archive";
import { Carte, CarteEnAttente, Vide } from "@/components/admin/clients/Carte";
import { CarteIdentite, Reperes } from "@/components/admin/clients/Identite";
import Codes from "@/components/admin/clients/Codes";
import Impots from "@/components/admin/clients/Impots";
import Paiements from "@/components/admin/clients/Paiements";
import ProfilCulinaire from "@/components/admin/clients/ProfilCulinaire";
import Reservations from "@/components/admin/clients/Reservations";
import SessionsRegulieres from "@/components/admin/clients/SessionsRegulieres";
import {
  ATraiter,
  AvisLaisses,
  Demandes,
  Messages,
  Signalements,
} from "@/components/admin/clients/Suivi";
import BlocageCompte, { titreBlocage } from "@/components/admin/protection/BlocageCompte";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { toClientView, type ClientView } from "@/lib/api/adapt";
import { useClient } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";
import { useClientOverview } from "@/lib/api/client-overview";
import { adminErrorMessage } from "@/lib/api/errors";

/* ─────────────────────────────────────────────────────────────────────────────
   La fiche client (MajorD 22/12) : tout ce que la console sait d'un client, sur
   une page. À gauche qui il est, à droite ce qui se passe avec lui. Chaque ligne
   mène à l'écran où l'élément se traite. Un compte archivé est en lecture seule.

   Le rôle ne s'y change pas : chaque rôle a son propre parcours d'inscription.
   ───────────────────────────────────────────────────────────────────────────── */

const COLONNES = "grid grid-cols-1 items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]";

export default function ClientDetailPage() {
  const params = useParams<{ id: string }>();
  const { data, isPending, isLoadingError, error, refetch } = useClient(params.id);

  if (isPending) {
    return (
      <SkeletonGroup label="Chargement de la fiche client" className={COLONNES}>
        <div className="space-y-4">
          <Skeleton className="h-80 rounded-3xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </SkeletonGroup>
    );
  }

  if (isLoadingError || !data) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-navy">
          {notFound ? "Client introuvable" : "Chargement impossible"}
        </h1>
        {!notFound && (
          <p className="mt-2 text-sm text-ink-mid">{adminErrorMessage(error)}</p>
        )}
        <div className="mt-6 flex justify-center gap-2">
          {!notFound && (
            <button onClick={() => refetch()} className="btn btn-navy">
              <RotateCw className="h-4 w-4" aria-hidden /> Réessayer
            </button>
          )}
          <Link href="/clients" className="btn btn-outline">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Retour aux clients
          </Link>
        </div>
      </div>
    );
  }

  return <Fiche id={params.id} client={toClientView(data)} />;
}

function Fiche({ id, client }: { id: string; client: ClientView }) {
  const suivi = useClientOverview(id);
  const o = suivi.data;

  return (
    <div className="space-y-4">
      <Link
        href="/clients"
        className="inline-flex min-h-10 items-center gap-2 text-xs text-ink-mid hover:text-navy"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Tous les clients
      </Link>

      <div className={COLONNES}>
        <aside aria-label="Profil du client" className="min-w-0 space-y-4">
          <CarteIdentite client={client} />
          <Reperes client={client} />
          <ProfilCulinaire id={id} client={client} />
          {o ? (
            <>
              <Impots userId={client.userId} nom={client.name} urssaf={o.urssaf} />
              <AvisLaisses reviews={o.reviews} />
            </>
          ) : (
            suivi.isPending && (
              <>
                <CarteEnAttente titre="Avance immédiate et impôts" />
                <CarteEnAttente titre="Avis laissés" />
              </>
            )
          )}
          {client.archived ? (
            <Carte titre="Compte archivé">
              <div className="mt-1">
                <ArchiveDates c={client} />
              </div>
            </Carte>
          ) : (
            <>
              <Carte titre={titreBlocage(client.blockedAt)}>
                <BlocageCompte
                  userId={client.userId}
                  nom={client.name || client.email}
                  bloqueLe={client.blockedAt}
                  motif={client.blockedReason}
                />
              </Carte>
              <Carte titre="Fermer ce compte">
                <p className="mb-3 mt-1 text-xs leading-relaxed text-ink-mid">
                  Le compte est archivé jusqu’à la fin de la durée légale, puis effacé.
                  Impossible tant qu’une réservation est ouverte.
                </p>
                <DeleteAccountButton
                  userId={client.userId}
                  nom={client.name || client.email}
                  role="client"
                  retourVers="/clients"
                />
              </Carte>
            </>
          )}
        </aside>

        <div className="min-w-0 space-y-4">
          {suivi.isError && (
            <Carte titre="Suivi indisponible">
              <Vide>
                Paiements, messages, demandes, signalements et avis n’ont pas pu être chargés.
                Réessayez dans un instant.
              </Vide>
              <button
                type="button"
                onClick={() => suivi.refetch()}
                className="btn btn-outline mt-3 min-h-10"
              >
                <RotateCw className="h-4 w-4" aria-hidden /> Réessayer
              </button>
            </Carte>
          )}
          {o ? (
            <ATraiter todo={o.todo} />
          ) : (
            suivi.isPending && <CarteEnAttente titre="À traiter pour ce client" />
          )}
          <Codes id={id} nom={client.name || client.email} archived={client.archived} />
          <SessionsRegulieres userId={client.userId} archived={client.archived} />
          <Reservations userId={client.userId} />
          {o ? (
            <>
              <Paiements payments={o.payments} />
              <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
                <Messages overview={o} archived={client.archived} />
                <div className="space-y-4">
                  <Demandes quotes={o.quotes} />
                  <Signalements issues={o.issues} />
                </div>
              </div>
            </>
          ) : (
            suivi.isPending && (
              <>
                <CarteEnAttente titre="Paiements et factures" lignes={4} />
                <CarteEnAttente titre="Messages" />
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
}
