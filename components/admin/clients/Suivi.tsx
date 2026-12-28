"use client";

import WriteToUserButton from "@/components/admin/WriteToUserButton";
import type { BadgeTone } from "@/components/ui/Badge";
import type { ClientOverview, ClientTodo } from "@/lib/api/client-overview";
import { CONTACT_STATUS_LABEL } from "@/lib/api/contact";
import { quoteStatusLabel, quoteStatusTone } from "@/lib/api/quotes";
import { moment, shortDate } from "./activite";
import { Carte, Ligne, Lignes, Pages, usePages, Vide } from "./Carte";

/* Ce qui attend l'équipe, les échanges, les demandes, les signalements et les avis. */

type Badge = { label: string; tone: BadgeTone };
const A_FAIRE: Badge = { label: "À faire", tone: "warning" };

const TODO: Record<
  ClientTodo["kind"],
  (t: ClientTodo) => { titre: string; detail: string; href: string; badge: Badge }
> = {
  invoice_missing: (t) => ({
    titre: "Facture à déposer",
    detail: `Prestation du ${shortDate(t.at)}${t.urssafWaiting ? " : l’URSSAF attend la facture" : ""}`,
    href: `/reservations/${t.targetId}`,
    badge: A_FAIRE,
  }),
  support_unread: (t) => ({
    titre: "Message sans réponse",
    detail: `Support, reçu ${moment(t.at)}`,
    href: `/messagerie?c=${t.targetId}`,
    badge: { label: "Non lu", tone: "warning" },
  }),
  contact_new: (t) => ({
    titre: "Message du formulaire de contact",
    detail: `Reçu le ${shortDate(t.at)}`,
    href: `/contact?m=${t.targetId}`,
    badge: { label: "Non lu", tone: "warning" },
  }),
  quote_needs_chef: (t) => ({
    titre: "Demande sans batch cooker",
    detail: `Reçue le ${shortDate(t.at)}`,
    href: `/demandes?d=${t.targetId}`,
    badge: A_FAIRE,
  }),
  issue_open: (t) => ({
    titre: "Signalement ouvert",
    detail: `Reçu le ${shortDate(t.at)}`,
    href: "/signalements",
    badge: A_FAIRE,
  }),
  review_reported: (t) => ({
    titre: "Avis signalé",
    detail: `Signalé le ${shortDate(t.at)}`,
    href: "/avis?etat=reported",
    badge: A_FAIRE,
  }),
  cesu_to_confirm: (t) => ({
    titre: "CESU à confirmer",
    detail: `Déclaré le ${shortDate(t.at)}`,
    href: "/transactions?volet=cesu",
    badge: A_FAIRE,
  }),
  cancellation_claim: (t) => ({
    titre: "Motif d’annulation à examiner",
    detail: `Prestation annulée le ${shortDate(t.at)}`,
    href: `/reservations/${t.targetId}`,
    badge: A_FAIRE,
  }),
};

export function ATraiter({ todo }: { todo: ClientTodo[] }) {
  const { visibles, pages } = usePages(todo);
  return (
    <Carte titre="À traiter pour ce client" total={todo.length}>
      {todo.length === 0 ? (
        <Vide>Rien à traiter pour ce client.</Vide>
      ) : (
        <Lignes>
          {visibles.map((t) => (
            <Ligne key={t.kind + t.targetId} {...TODO[t.kind](t)} />
          ))}
        </Lignes>
      )}
      <Pages {...pages} nom="éléments à traiter" />
    </Carte>
  );
}

/** Le texte des messages ne se lit qu'au clic : l'ouverture d'un fil est tracée. */
export function Messages({
  overview,
  archived,
}: {
  overview: ClientOverview;
  archived: boolean;
}) {
  const fils = [
    ...overview.conversations.map((c) => ({
      id: c.id,
      at: c.lastMessageAt,
      titre: c.type === "support" ? "Support Lab’s Food" : `Avec ${c.chefName ?? "un batch cooker"}`,
      detail: `Dernier message ${moment(c.lastMessageAt)}`,
      href: `/messagerie?c=${c.id}`,
      badge: c.unread
        ? { label: "Non lu", tone: "warning" as const }
        : c.flagged
          ? { label: "Coordonnées échangées", tone: "danger" as const }
          : undefined,
    })),
    ...overview.contactMessages.map((m) => ({
      id: m.id,
      at: m.createdAt,
      titre: "Formulaire de contact",
      detail:
        m.status === "new"
          ? shortDate(m.createdAt)
          : `${shortDate(m.createdAt)} · ${CONTACT_STATUS_LABEL[m.status].toLowerCase()}`,
      href: `/contact?m=${m.id}`,
      badge: m.status === "new" ? { label: "Non lu", tone: "warning" as const } : undefined,
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  const { visibles, pages } = usePages(fils);

  return (
    <Carte titre="Messages" total={fils.length}>
      {fils.length === 0 ? (
        <>
          <Vide>Aucune conversation avec ce client.</Vide>
          {!archived && (
            <WriteToUserButton userId={overview.userId} variant="nouveau" className="mt-3" />
          )}
        </>
      ) : (
        <Lignes>
          {visibles.map((f) => (
            <Ligne key={f.id} {...f} />
          ))}
        </Lignes>
      )}
      <Pages {...pages} nom="messages" />
    </Carte>
  );
}

export function Demandes({ quotes }: { quotes: ClientOverview["quotes"] }) {
  const { visibles, pages } = usePages(quotes);
  return (
    <Carte titre="Demandes sur-mesure" total={quotes.length}>
      {quotes.length === 0 ? (
        <Vide>Aucune demande.</Vide>
      ) : (
        <Lignes>
          {visibles.map((q) => (
            <Ligne
              key={q.id}
              href={`/demandes?d=${q.id}`}
              titre={q.title?.trim() || "Demande sans titre"}
              detail={[
                q.persons ? `${q.persons} personne${q.persons > 1 ? "s" : ""}` : null,
                q.chefName,
                shortDate(q.createdAt),
              ]
                .filter(Boolean)
                .join(" · ")}
              badge={{ label: quoteStatusLabel[q.status], tone: quoteStatusTone[q.status] }}
            />
          ))}
        </Lignes>
      )}
      <Pages {...pages} nom="demandes" />
    </Carte>
  );
}

export function Signalements({ issues }: { issues: ClientOverview["issues"] }) {
  const { visibles, pages } = usePages(issues);
  return (
    <Carte titre="Signalements" total={issues.length}>
      {issues.length === 0 ? (
        <Vide>Aucun signalement.</Vide>
      ) : (
        <Lignes>
          {visibles.map((i) => (
            <Ligne
              key={i.id}
              // La page des signalements ne liste que ceux à traiter.
              href={i.resolvedAt ? `/reservations/${i.bookingId}` : "/signalements"}
              titre={i.reasonLabel}
              detail={[i.chefName, `prestation du ${shortDate(i.sessionAt)}`]
                .filter(Boolean)
                .join(" · ")}
              badge={
                i.resolvedAt
                  ? { label: "Classé", tone: "neutral" }
                  : { label: "À traiter", tone: "warning" }
              }
            />
          ))}
        </Lignes>
      )}
      <Pages {...pages} nom="signalements" />
    </Carte>
  );
}

export function AvisLaisses({ reviews }: { reviews: ClientOverview["reviews"] }) {
  const { visibles, pages } = usePages(reviews);
  return (
    <Carte titre="Avis laissés" total={reviews.length}>
      {reviews.length === 0 ? (
        <Vide>Aucun avis.</Vide>
      ) : (
        <Lignes>
          {visibles.map((r) => (
            <Ligne
              key={r.id}
              href={`/avis?etat=${r.reportPending ? "reported" : r.status}`}
              titre={[`${r.rating} sur 5`, r.chefName].filter(Boolean).join(" · ")}
              detail={`Prestation du ${shortDate(r.sessionAt)}`}
              badge={
                r.reportPending
                  ? { label: "Signalé", tone: "warning" }
                  : r.status === "published"
                    ? { label: "Publié", tone: "success" }
                    : { label: "Masqué", tone: "neutral" }
              }
            />
          ))}
        </Lignes>
      )}
      <Pages {...pages} nom="avis" />
    </Carte>
  );
}
