"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ChevronDown, Pencil, Plus, Trash2 } from "lucide-react";
import Badge from "@/components/ui/Badge";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import InfoPopover from "@/components/ui/InfoPopover";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import {
  useDeleteChefFormule,
  useUpdateChefFormule,
  type ChefFormule,
} from "@/lib/api/formules";
import { compte } from "@/lib/lot";
import { cn, initials } from "@/lib/utils";
import FormuleDialog from "./FormuleDialog";
import Pagination from "./Pagination";
import { apresCredit, duree, eurosCents, paginer, taux, type Groupe } from "./outils";

/* ─────────────────────────────────────────────────────────────────────────────
   Un batch cooker et ses formules : une ligne qui s'ouvre sur un tableau de
   cinq formules au plus par page, avec ce que l'équipe peut y faire.
   ───────────────────────────────────────────────────────────────────────────── */

/** Une ligne qui s'ouvre : toute la ligne est cliquable, le bouton dit ce qu'elle fera. */
function EnTeteRepliable({
  id,
  ouvert,
  onToggle,
  children,
}: {
  id: string;
  ouvert: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-expanded={ouvert}
      aria-controls={id}
      onClick={onToggle}
      className="flex w-full items-center gap-4 px-5 py-3 text-left"
    >
      <span className="min-w-0 flex-1">{children}</span>
      <span className="btn btn-sm btn-outline shrink-0">
        {ouvert ? "Fermer" : "Ouvrir"}
        <ChevronDown className={cn("h-3 w-3", ouvert && "rotate-180")} aria-hidden />
      </span>
    </button>
  );
}

/** TTC en gras, puis HT et TVA au taux de l'API. */
function Montant({
  ttc,
  ht,
  vatRateBps,
}: {
  ttc: number;
  ht: number | undefined;
  vatRateBps: number | undefined;
}) {
  return (
    <>
      <span className="block font-semibold text-navy">{eurosCents(ttc)} TTC</span>
      {ht != null && vatRateBps != null && (
        <span className="block text-xs text-ink-soft">
          {eurosCents(ht)} HT · TVA {taux(vatRateBps)} {eurosCents(ttc - ht)}
        </span>
      )}
    </>
  );
}

export default function GroupeFormules({
  groupe: g,
  ouvert,
  onToggle,
  vatRateBps,
}: {
  groupe: Groupe;
  ouvert: boolean;
  onToggle: () => void;
  vatRateBps: number | null;
}) {
  const id = useId();
  const [page, setPage] = useState(0);
  const [edition, setEdition] = useState<ChefFormule | "nouvelle" | null>(null);
  const vue = paginer(g.offres, page);
  const actives = g.offres.filter((o) => o.active).length;

  return (
    <li className="card overflow-hidden">
      <EnTeteRepliable id={id} ouvert={ouvert} onToggle={onToggle}>
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span
            aria-hidden
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-white"
          >
            {initials(g.nom)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-navy">{g.nom}</span>
            <span className="block text-[13px] tabular-nums text-ink-soft">
              {actives === 0
                ? `${compte(g.offres.length, "formule")}, aucune active`
                : compte(g.offres.length, "formule")}{" "}
              · {compte(g.reservations, "réservation")}
            </span>
          </span>
          <span className="w-full text-[13px] tabular-nums text-ink-mid sm:w-auto">
            {g.min == null || g.max == null ? (
              <span className="font-semibold text-[#8a5a00]">Aucune formule active</span>
            ) : g.min === g.max ? (
              <>
                <span className="font-semibold text-navy">{eurosCents(g.min)}</span> TTC
              </>
            ) : (
              <>
                de <span className="font-semibold text-navy">{eurosCents(g.min)}</span> à{" "}
                <span className="font-semibold text-navy">{eurosCents(g.max)}</span> TTC
              </>
            )}
          </span>
        </span>
      </EnTeteRepliable>

      {ouvert && (
        <div id={id} className="border-t border-[rgba(0,35,75,0.1)]">
          {g.offres.length === 0 ? (
            <p className="px-5 py-4 text-sm text-ink-soft">
              Aucune formule : aucun client ne peut réserver {g.nom}.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Formule</th>
                    <th>Durée</th>
                    <th>Plats</th>
                    <th>Résa.</th>
                    <th>
                      <span className="inline-flex items-center gap-1">
                        Chiffre d&apos;affaires
                        <InfoPopover label="Comment est calculé le chiffre d'affaires ?">
                          Montant payé ou à payer par les clients pour cette formule,
                          réservations annulées exclues.
                        </InfoPopover>
                      </span>
                    </th>
                    <th style={{ textAlign: "right" }}>Prix</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {vue.items.map((o) => (
                    <LigneFormule
                      key={o.id}
                      formule={o}
                      onModifier={() => setEdition(o)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {vue.pages > 1 && (
            <div className="border-t border-[rgba(0,35,75,0.07)] px-4 py-2.5">
              <Pagination vue={vue} total={g.offres.length} nom="formule" onPage={setPage} />
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(0,35,75,0.07)] px-4 py-2.5">
            <Link
              href={`/batchcookers/${g.id}`}
              className="text-[13px] font-semibold text-terra-ink underline-offset-2 hover:underline"
            >
              Voir la fiche de {g.nom}
            </Link>
            <button
              type="button"
              onClick={() => setEdition("nouvelle")}
              className="btn btn-sm btn-outline"
            >
              <Plus className="h-3 w-3" aria-hidden /> Ajouter une formule
            </button>
          </div>
        </div>
      )}

      {edition && (
        <FormuleDialog
          key={edition === "nouvelle" ? "nouvelle" : edition.id}
          open
          onClose={() => setEdition(null)}
          chef={{ id: g.id, nom: g.nom }}
          formule={edition === "nouvelle" ? undefined : edition}
          vatRateBps={vatRateBps}
        />
      )}
    </li>
  );
}

function LigneFormule({
  formule: o,
  onModifier,
}: {
  formule: ChefFormule;
  onModifier: () => void;
}) {
  const toast = useToast();
  const update = useUpdateChefFormule();
  const supprimer = useDeleteChefFormule();
  const [aConfirmer, setAConfirmer] = useState<"visibilite" | "suppression" | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const personnes = o.supplements?.includedPersons ?? o.includedPersons;

  function basculer() {
    setErreur(null);
    update.mutate(
      { id: o.id, input: { active: !o.active } },
      {
        onSuccess: () => {
          setAConfirmer(null);
          toast.success(
            o.active ? `« ${o.name} » n'est plus proposée` : `« ${o.name} » est de nouveau proposée`,
            `${o.chef.displayName} en est prévenu dans son espace.`,
          );
        },
        onError: (e) => setErreur(adminErrorMessage(e)),
      },
    );
  }

  function retirer() {
    setErreur(null);
    supprimer.mutate(o.id, {
      onSuccess: () => {
        setAConfirmer(null);
        toast.success(`« ${o.name} » supprimée`);
      },
      onError: (e) => setErreur(adminErrorMessage(e)),
    });
  }

  return (
    <tr className={cn(!o.active && "opacity-60")}>
      <td className="font-semibold text-navy">
        <span className="flex flex-wrap items-center gap-2">
          {o.name}
          {!o.active && <Badge tone="neutral">Désactivée</Badge>}
        </span>
      </td>
      <td className="whitespace-nowrap text-ink-mid">{duree(o.durationMinutes)}</td>
      <td className="text-ink-mid">
        {o.mealsIncluded != null ? compte(o.mealsIncluded, "plat") : "—"}
        {personnes != null && (
          <span className="block text-ink-soft">{personnes} pers. comprises</span>
        )}
      </td>
      <td className="text-ink-mid">{o.bookingsCount}</td>
      <td className="whitespace-nowrap">
        <Montant
          ttc={o.revenue?.ttcCents ?? 0}
          ht={o.revenue?.htCents}
          vatRateBps={o.vatRateBps}
        />
      </td>
      <td className="whitespace-nowrap text-right">
        <Montant ttc={o.priceCents} ht={o.priceHtCents} vatRateBps={o.vatRateBps} />
        <span className="block text-xs text-ink-soft">
          {eurosCents(apresCredit(o.priceCents))} après crédit d&apos;impôt
        </span>
      </td>
      <td>
        <span className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={onModifier}
            aria-label={`Modifier ${o.name}`}
            className="hit flex h-8 w-8 items-center justify-center rounded-lg bg-cream-soft text-navy hover:bg-cream-deep"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={o.active}
            aria-label={`${o.active ? "Retirer" : "Proposer"} ${o.name}`}
            onClick={() => setAConfirmer("visibilite")}
            disabled={update.isPending}
            className={cn(
              "hit relative h-6 w-11 shrink-0 rounded-full transition-colors",
              o.active ? "bg-terra" : "bg-cream-deep",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "absolute top-1 h-4 w-4 rounded-full bg-white transition-transform",
                o.active ? "translate-x-6" : "translate-x-1",
              )}
            />
          </button>
          {o.bookingsCount === 0 ? (
            <button
              type="button"
              onClick={() => setAConfirmer("suppression")}
              aria-label={`Supprimer ${o.name}`}
              className="hit flex h-8 w-8 items-center justify-center rounded-lg text-ink-soft hover:bg-danger-soft hover:text-danger"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          ) : (
            <span className="h-8 w-8" aria-hidden />
          )}
        </span>

        <ConfirmDialog
          open={aConfirmer === "visibilite"}
          onClose={() => setAConfirmer(null)}
          onConfirm={basculer}
          pending={update.isPending}
          error={erreur}
          tone={o.active ? "danger" : "primary"}
          title={o.active ? `Retirer « ${o.name} » de l'offre ?` : `Proposer « ${o.name} » de nouveau ?`}
          lead={
            o.active
              ? "Les clients ne peuvent plus la réserver. Les réservations déjà prises ne changent pas."
              : "Les clients peuvent de nouveau la réserver, au prix affiché."
          }
          detail={`${o.chef.displayName} en est prévenu dans son espace.`}
          confirmLabel={o.active ? "Retirer de l'offre" : "Proposer de nouveau"}
        />
        <ConfirmDialog
          open={aConfirmer === "suppression"}
          onClose={() => setAConfirmer(null)}
          onConfirm={retirer}
          pending={supprimer.isPending}
          error={erreur}
          tone="danger"
          title={`Supprimer « ${o.name} » ?`}
          lead="Elle n'a aucune réservation : elle disparaît pour de bon de la liste du batch cooker."
          detail={`${o.chef.displayName} en est prévenu dans son espace.`}
          confirmLabel="Supprimer la formule"
        />
      </td>
    </tr>
  );
}
