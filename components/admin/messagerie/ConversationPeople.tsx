import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Avatar } from "@/components/uistacks/avatar";
import { cn } from "@/lib/utils";
import type { AdminConversation } from "@/lib/api/messaging";

/** Une personne de l'en-tête d'un fil, et la fiche qu'elle ouvre. */
export interface Person {
  name: string;
  /** Null : rien à ouvrir (compte supprimé, fiche introuvable). */
  href: string | null;
  /** Pour les lecteurs d'écran : « fiche client », « fiche batch cooker ». */
  kind: "client" | "batch cooker";
}

/**
 * Qui parle dans ce fil : la personne qui écrit au support, ou le client puis
 * le batch cooker. Un client archivé reste lisible dans Clients ; un batch
 * cooker supprimé n'est plus listé dans Batch cookers, il n'a donc pas de lien.
 */
export function peopleOf(c: AdminConversation): Person[] {
  if (c.type === "support") {
    const u = c.supportUser;
    if (!u) return [{ name: "Compte supprimé", href: null, kind: "client" }];
    if (u.role === "chef") {
      const live = u.email !== null && u.chefProfileId;
      return [
        {
          name: u.name,
          href: live ? `/batchcookers/${u.chefProfileId}` : null,
          kind: "batch cooker",
        },
      ];
    }
    return [{ name: u.name, href: `/clients/${u.userId}`, kind: "client" }];
  }
  const people: Person[] = [];
  people.push(
    c.client
      ? { name: c.client.name, href: `/clients/${c.client.userId}`, kind: "client" }
      : { name: "Client", href: null, kind: "client" },
  );
  people.push(
    c.chef
      ? {
          name: c.chef.name,
          href: c.chef.email !== null ? `/batchcookers/${c.chef.chefProfileId}` : null,
          kind: "batch cooker",
        }
      : { name: "Batch cooker", href: null, kind: "batch cooker" },
  );
  return people;
}

const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-terra focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

/** Les pastilles : une par personne, chacune ouvre sa fiche. Le batch cooker en terra, comme ses bulles. */
export function PeopleAvatars({ people }: { people: Person[] }) {
  return (
    <div className="flex shrink-0 -space-x-1">
      {people.map((p) => {
        const face = (
          <Avatar
            name={p.name === "Compte supprimé" ? undefined : p.name}
            tone={p.kind === "batch cooker" ? "chef" : "client"}
            size="md"
            aria-hidden
            className={people.length > 1 ? "rounded-full ring-2 ring-paper" : undefined}
          />
        );
        return p.href ? (
          <Link
            key={p.kind}
            href={p.href}
            aria-label={`Ouvrir la fiche ${p.kind} de ${p.name}`}
            className={cn(
              "rounded-full transition-shadow hover:ring-2 hover:ring-terra hover:ring-offset-2 hover:ring-offset-paper",
              FOCUS,
            )}
          >
            {face}
          </Link>
        ) : (
          <span key={p.kind}>{face}</span>
        );
      })}
    </div>
  );
}

/** Les noms, chacun lien vers sa fiche ; la flèche signale le lien. */
export function PeopleNames({ people }: { people: Person[] }) {
  return (
    <p className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-navy">
      {people.map((p, i) => (
        <span key={p.kind} className="flex min-w-0 items-center gap-1.5">
          {i > 0 && <span className="font-normal text-ink-soft">↔</span>}
          {p.href ? (
            <Link
              href={p.href}
              title={`Ouvrir la fiche ${p.kind}`}
              className={cn(
                "inline-flex min-w-0 items-center gap-1 rounded-sm underline-offset-2 hover:text-terra-ink hover:underline",
                FOCUS,
              )}
            >
              <span className="truncate">{p.name}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-soft" aria-hidden />
            </Link>
          ) : (
            <span className="truncate">{p.name}</span>
          )}
        </span>
      ))}
    </p>
  );
}
