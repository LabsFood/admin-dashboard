"use client";

import type { ReactNode } from "react";
import {
  FileText,
  List,
  Loader2,
  Mail,
  MessageSquare,
  MoreHorizontal,
  PencilLine,
  RotateCw,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { Menu } from "@base-ui/react/menu";
import Badge from "@/components/ui/Badge";
import InfoPopover from "@/components/ui/InfoPopover";
import { dateCourte } from "@/components/money/transactions/outils";
import type { EtatClient, UrssafClient } from "@/lib/api/urssaf";
import { Deux } from "./Tableau";
import { ETAT_CLIENT, quand, resultat } from "./outils";

export type Geste =
  | "inscrire"
  | "relancer"
  | "relire"
  | "ecrire"
  | "corriger"
  | "formulaire"
  | "appels";

/** L'action principale de chaque statut ; les autres sont dans le menu. */
const PRINCIPALE: Record<EtatClient, { geste: Geste; label: string; Icon: LucideIcon }> = {
  form_missing: { geste: "relancer", label: "Demander le formulaire", Icon: Mail },
  to_register: { geste: "inscrire", label: "Inscrire", Icon: UserPlus },
  registration_failed: { geste: "inscrire", label: "Réessayer", Icon: RotateCw },
  pending: { geste: "relancer", label: "Relancer le client", Icon: Mail },
  active: { geste: "relire", label: "Relire son statut", Icon: RotateCw },
  blocked: { geste: "ecrire", label: "Écrire au client", Icon: MessageSquare },
};

const BLOCAGE: Record<string, string> = {
  MANDAT_ECHU: "Son mandat a expiré",
  PARTICULIER_BLOQUE: "Son compte est bloqué à l'URSSAF",
};

function detail(c: UrssafClient): string {
  const r = c.registration;
  switch (c.state) {
    case "form_missing":
      return c.askedAt ? `Demandé le ${dateCourte(c.askedAt)}` : "Pas encore demandé";
    case "to_register":
      if (c.registrationRequestedAt) return "Inscription en cours d'envoi";
      return c.askedAt ? `Relancé le ${dateCourte(c.askedAt)}` : "Rien n'a encore été envoyé";
    case "registration_failed": {
      const essais = `${r.failedAttempts} essai${r.failedAttempts > 1 ? "s" : ""}`;
      if (c.registrationRequestedAt) return `Pas de réponse (${essais}), nouvel essai automatique`;
      return `${r.lastError?.message ?? r.lastError?.code ?? "L'URSSAF n'a pas répondu"} (${essais})`;
    }
    case "pending":
      return c.askedAt
        ? `Relancé le ${dateCourte(c.askedAt)}`
        : `Inscrit le ${dateCourte(r.registeredAt)}`;
    case "active":
      return `Inscrit le ${dateCourte(r.registeredAt)}`;
    case "blocked":
      return BLOCAGE[c.transmission?.code ?? ""] ?? `Code URSSAF : ${c.transmission?.code ?? "inconnu"}`;
  }
}

/** Un client : son statut, puis l'action qui le fait avancer. */
export default function LigneClient({
  c,
  occupe,
  faire,
}: {
  c: UrssafClient;
  /** Une action de cette ligne est en route. */
  occupe: boolean;
  faire: (geste: Geste, c: UrssafClient) => void;
}) {
  const nom = c.name ?? "Client sans nom";
  const etat = ETAT_CLIENT[c.state];
  const p = PRINCIPALE[c.state];
  const rempli = c.state !== "form_missing";
  const inscrit = c.registration.registered;
  const alerte = c.state === "registration_failed" || c.state === "blocked";
  const libelle = c.state === "form_missing" && c.askedAt ? "Relancer" : p.label;

  const menu: [Geste, LucideIcon, string, boolean][] = [
    ["relire", RotateCw, "Relire son statut", inscrit],
    ["corriger", PencilLine, "Corriger son formulaire", rempli && !inscrit],
    ["formulaire", FileText, "Ouvrir son formulaire", rempli],
    ["ecrire", MessageSquare, "Écrire au client", true],
    ["appels", List, "Voir ses appels", !!c.name && !!c.lastCall],
  ];

  return (
    <tr>
      <td className="font-semibold text-navy">{nom}</td>
      <td>
        <Deux
          haut={
            <span className="inline-flex items-center gap-1">
              <Badge tone={etat.tone} dot>
                {etat.label}
              </Badge>
              <InfoPopover label={`Que veut dire « ${etat.label} » ?`}>{etat.info}</InfoPopover>
            </span>
          }
          bas={detail(c)}
          basClass={alerte ? "text-danger" : "text-ink-soft"}
        />
      </td>
      <td className={`text-sm ${rempli ? "text-ink-mid" : "text-ink-soft"}`}>
        {rempli ? `Rempli le ${dateCourte(c.dossierFilledAt)}` : "Pas rempli"}
      </td>
      <td className={`text-sm ${c.lastCall?.outcome === "failed" ? "text-danger" : "text-ink-soft"}`}>
        {c.lastCall
          ? `${quand(c.lastCall.at)} · ${c.lastCall.outcome === "failed" ? resultat(c.lastCall) : "Réponse reçue"}`
          : "Aucun appel"}
      </td>
      <td>
        <span className="flex items-center gap-2">
          <button
            type="button"
            disabled={occupe}
            onClick={() => faire(p.geste, c)}
            className={`btn btn-sm w-52 justify-center ${c.state === "to_register" ? "btn-primary" : "btn-outline"}`}
          >
            {occupe ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <p.Icon className="h-3.5 w-3.5" aria-hidden />
            )}
            {libelle}
          </button>
          <Menu.Root>
            <Menu.Trigger
              aria-label={`Autres actions pour ${nom}`}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft hover:bg-cream-deep hover:text-navy"
            >
              <MoreHorizontal className="h-4 w-4" aria-hidden />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner align="end" sideOffset={4} className="z-50">
                <Menu.Popup className="w-60 rounded-xl border border-[rgba(0,35,75,0.1)] bg-paper p-1 shadow-[0_18px_48px_-18px_rgba(0,35,75,0.35)]">
                  {menu
                    .filter(([geste, , , utile]) => utile && geste !== p.geste)
                    .map(([geste, Icon, label]) => (
                      <Entree key={geste} onClick={() => faire(geste, c)}>
                        <Icon className="h-4 w-4 text-ink-soft" aria-hidden />
                        {label}
                      </Entree>
                    ))}
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        </span>
      </td>
    </tr>
  );
}

function Entree({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <Menu.Item
      onClick={onClick}
      className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg px-3 text-[13px] font-medium text-navy outline-none data-[highlighted]:bg-cream-deep"
    >
      {children}
    </Menu.Item>
  );
}
