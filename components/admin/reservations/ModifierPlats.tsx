"use client";

import { useMemo, useState } from "react";
import { Check, Pencil } from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import InfoPopover from "@/components/ui/InfoPopover";
import { useToast } from "@/components/ui/Toaster";
import { cn } from "@/lib/utils";
import { ApiError } from "@/lib/api/client";
import { adminErrorMessage } from "@/lib/api/errors";
import { useChefDishes, type ReviewItem } from "@/lib/api/moderation";
import { refLabel, useAllergens } from "@/lib/api/referentials";
import { useUpdateBooking, type Booking } from "@/lib/api/bookings";

/* ─────────────────────────────────────────────────────────────────────────────
   « Modifier les plats » d'une réservation (MajorD, 17/12).

   L'outil du support (`PATCH /admin/bookings/{id}`, audité) : il passe même un
   menu figé, tracé `menuFrozenOverride`. Les plats publiés du batch cooker,
   5 par page avec une recherche. Un plat gardé garde ses portions (l'API). Un
   plat en conflit d'allergie, ou non vérifié, l'API le refuse : seul le client
   l'accepte.
   ───────────────────────────────────────────────────────────────────────────── */

const PAR_PAGE = 5;

export function ModifierPlats({ booking }: { booking: Booking }) {
  const [ouvert, setOuvert] = useState(false);
  if (!booking.chef?.id) return null;
  return (
    <span className="inline-flex items-center gap-1.5">
      <button type="button" onClick={() => setOuvert(true)} className="btn btn-outline btn-sm">
        <Pencil className="h-3 w-3" aria-hidden /> Modifier les plats
      </button>
      <InfoPopover label="Que fait « Modifier les plats » ?">
        Ce bouton sert au support, pour réparer une réservation. Si un plat contient un
        allergène déclaré par le client, ou des allergènes non vérifiés, l’API le refuse :
        seul le client peut l’accepter, depuis son espace.
      </InfoPopover>
      {ouvert && <Fenetre booking={booking} onClose={() => setOuvert(false)} />}
    </span>
  );
}

function Fenetre({ booking, onClose }: { booking: Booking; onClose: () => void }) {
  const toast = useToast();
  const dishes = useChefDishes(booking.chef?.id);
  const allergens = useAllergens();
  const update = useUpdateBooking();
  const [choisis, setChoisis] = useState<string[]>(() =>
    (booking.meals ?? []).map((m) => m.mealId),
  );
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [erreur, setErreur] = useState<string | null>(null);

  const publies = useMemo(() => {
    const tous = (dishes.data ?? []).filter((d) => d.status === "published");
    const mot = q.trim().toLocaleLowerCase("fr");
    return mot ? tous.filter((d) => d.name.toLocaleLowerCase("fr").includes(mot)) : tous;
  }, [dishes.data, q]);
  const pages = Math.max(1, Math.ceil(publies.length / PAR_PAGE));
  const courante = Math.min(page, pages - 1);
  const visibles = publies.slice(courante * PAR_PAGE, (courante + 1) * PAR_PAGE);

  const basculer = (id: string) =>
    setChoisis((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  const allergenesDe = (d: ReviewItem) => {
    if (d.allergensVerifiedAt === null) return "non vérifiés";
    if (d.allergensNone || d.allergens.length === 0) return "aucun";
    return d.allergens
      .map((c) => refLabel(allergens.data, c).toLocaleLowerCase("fr"))
      .join(", ");
  };

  const valider = () => {
    setErreur(null);
    // Sans `portions` : un plat gardé garde les siennes, un nouveau suit les personnes.
    update.mutate(
      { id: booking.id, patch: { meals: choisis.map((mealId) => ({ mealId })) } },
      {
        onSuccess: () => {
          toast.success("Plats enregistrés");
          onClose();
        },
        onError: (e) => setErreur(refus(e)),
      },
    );
  };

  const chef = booking.chef?.displayName ?? "du batch cooker";
  return (
    <ConfirmDialog
      open
      onClose={onClose}
      onConfirm={valider}
      pending={update.isPending}
      error={erreur}
      size="lg"
      title="Plats de la réservation"
      lead={`Les plats publiés de ${chef}. Chacun est cuisiné pour les personnes réservées.`}
      confirmLabel="Enregistrer les plats"
    >
      <input
        type="search"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setPage(0);
        }}
        placeholder="Chercher un plat…"
        aria-label="Chercher un plat"
        className="input-base mt-4"
      />
      {dishes.isPending ? (
        <p className="py-6 text-center text-sm text-ink-soft">Chargement des plats…</p>
      ) : visibles.length === 0 ? (
        <p className="py-6 text-center text-sm text-ink-soft">
          {q ? "Aucun plat publié à ce nom." : "Ce batch cooker n’a aucun plat publié."}
        </p>
      ) : (
        <ul className="mt-3 space-y-0.5">
          {visibles.map((d) => {
            const on = choisis.includes(d.id);
            return (
              <li key={d.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => basculer(d.id)}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-md px-2 py-2.5 text-left",
                    on ? "bg-cream-soft" : "hover:bg-cream-soft/60",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px]",
                      on ? "bg-navy text-white" : "border border-ink-soft/60 bg-paper",
                    )}
                  >
                    {on && <Check className="h-3 w-3" strokeWidth={3} aria-hidden />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-navy">{d.name}</span>
                    <span className="block text-[12px] text-ink-mid">
                      Allergènes : {allergenesDe(d)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {pages > 1 && (
        <div className="mt-2 flex items-center justify-between text-xs text-ink-soft">
          <span className="tabular-nums">
            {courante * PAR_PAGE + 1}–{Math.min((courante + 1) * PAR_PAGE, publies.length)} sur{" "}
            {publies.length}
          </span>
          <span className="flex gap-1">
            <button
              type="button"
              onClick={() => setPage(courante - 1)}
              disabled={courante === 0}
              className="btn btn-outline btn-sm disabled:opacity-50"
            >
              Précédents
            </button>
            <button
              type="button"
              onClick={() => setPage(courante + 1)}
              disabled={courante >= pages - 1}
              className="btn btn-outline btn-sm disabled:opacity-50"
            >
              Suivants
            </button>
          </span>
        </div>
      )}
      {booking.menuFrozen && (
        <p className="mt-4 flex items-start gap-1.5 rounded-xl bg-warning-soft px-3 py-2 text-[13px] leading-relaxed text-navy">
          <span>
            <span className="font-semibold">Menu figé :</span> le changement passe quand même et
            il est tracé dans le journal d’audit.
          </span>
          <InfoPopover label="Pourquoi la console passe-t-elle le gel ?">
            À 3 jours de la prestation, le client et le batch cooker ne changent plus les plats.
            La console le peut encore, pour réparer ; chaque changement est gardé dans le
            journal d’audit.
          </InfoPopover>
        </p>
      )}
      <p className="mt-4 text-sm font-semibold text-navy tabular-nums">
        {choisis.length} plat{choisis.length > 1 ? "s" : ""} choisi
        {choisis.length > 1 ? "s" : ""}
      </p>
    </ConfirmDialog>
  );
}

/** Le refus de l'API, en français. */
function refus(e: unknown): string {
  const body = (e instanceof ApiError ? e.body : null) as {
    code?: string;
    mealsIncluded?: number;
  } | null;
  switch (body?.code) {
    case "MEAL_COUNT_MISMATCH":
      return `La formule comprend ${body.mealsIncluded ?? "un nombre fixe de"} plats : choisissez-en exactement autant.`;
    case "ALLERGEN_CONFLICT":
      return "Un plat choisi contient un allergène déclaré par le client : lui seul peut l’accepter.";
    case "ALLERGENS_UNVERIFIED":
      return "Un plat choisi a des allergènes non vérifiés : seul le client peut l’accepter, ou le batch cooker doit d’abord les confirmer.";
    default:
      return adminErrorMessage(e);
  }
}
