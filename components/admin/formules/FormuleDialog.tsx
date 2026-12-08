"use client";

import { useState } from "react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import {
  useCreateChefFormule,
  useUpdateChefFormule,
  type ChefFormule,
  type ChefFormuleInput,
} from "@/lib/api/formules";
import { cn } from "@/lib/utils";
import { apresCredit, eurosCents, htDe, taux } from "./outils";

/* ─────────────────────────────────────────────────────────────────────────────
   Créer ou corriger la formule d'un batch cooker (maquette validée le 08/12).

   Mêmes règles que dans son espace : l'API refuse ce qui ne va pas, ce qui
   arrive ici en français. Il est prévenu dans son espace, et le nouveau prix ne
   vaut que pour les prochaines réservations.
   ───────────────────────────────────────────────────────────────────────────── */

/** Un montant saisi en euros (« 12,50 ») en centimes, ou null s'il ne se lit pas. */
function centimes(v: string): number | null {
  const n = Number(v.replace(",", ".").replace(/\s/g, ""));
  return v.trim() !== "" && Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
}
const enEuros = (cents: number | null | undefined) =>
  cents == null ? "" : String(cents / 100).replace(".", ",");
const entier = (v: string) => (/^\d+$/.test(v.trim()) ? Number(v) : null);

export default function FormuleDialog({
  open,
  onClose,
  chef,
  formule,
  vatRateBps,
}: {
  open: boolean;
  onClose: () => void;
  chef: { id: string; nom: string };
  /** Absente : une nouvelle formule. */
  formule?: ChefFormule;
  /** Le taux de la prestation, lu sur les formules que l'API renvoie. */
  vatRateBps: number | null;
}) {
  const toast = useToast();
  const creer = useCreateChefFormule();
  const modifier = useUpdateChefFormule();
  const mutation = formule ? modifier : creer;

  const [nom, setNom] = useState(formule?.name ?? "");
  const [heures, setHeures] = useState(String(Math.floor((formule?.durationMinutes ?? 180) / 60)));
  const [minutes, setMinutes] = useState(String((formule?.durationMinutes ?? 180) % 60));
  const [plats, setPlats] = useState(String(formule?.mealsIncluded ?? 4));
  const [personnes, setPersonnes] = useState(
    formule?.includedPersons == null ? "" : String(formule.includedPersons),
  );
  const [parPersonne, setParPersonne] = useState(enEuros(formule?.extraPersonCents));
  const [prix, setPrix] = useState(enEuros(formule?.priceCents));
  const [courses, setCourses] = useState(formule?.shoppingIncluded ?? false);
  const [frais, setFrais] = useState(enEuros(formule?.shoppingFeeCents || null));
  const [erreur, setErreur] = useState<string | null>(null);

  const prixCents = centimes(prix);
  const dureeMin = (entier(heures) ?? -1) * 60 + (entier(minutes) ?? -1);
  const nbPlats = entier(plats);
  const nbPersonnes = personnes.trim() === "" ? null : entier(personnes);
  const fraisCents = courses ? centimes(frais || "0") : 0;
  const parPersonneCents = parPersonne.trim() === "" ? null : centimes(parPersonne);

  const valide =
    nom.trim().length > 0 &&
    prixCents != null &&
    prixCents > 0 &&
    dureeMin >= 30 &&
    dureeMin <= 720 &&
    nbPlats != null &&
    nbPlats >= 1 &&
    nbPlats <= 20 &&
    (personnes.trim() === "" || (nbPersonnes != null && nbPersonnes >= 1)) &&
    (parPersonne.trim() === "" || parPersonneCents != null) &&
    fraisCents != null;

  function envoyer() {
    if (!valide) return;
    setErreur(null);
    const input: ChefFormuleInput = {
      name: nom.trim(),
      durationMinutes: dureeMin,
      priceCents: prixCents!,
      mealsIncluded: nbPlats!,
      includedPersons: nbPersonnes,
      extraPersonCents: parPersonneCents,
      shoppingIncluded: courses,
      shoppingFeeCents: fraisCents!,
    };
    const fini = {
      onSuccess: () => {
        toast.success(
          formule ? `« ${input.name} » enregistrée` : `« ${input.name} » ajoutée`,
          `${chef.nom} en est prévenu dans son espace.`,
        );
        onClose();
      },
      onError: (e: unknown) => setErreur(adminErrorMessage(e)),
    };
    if (formule) modifier.mutate({ id: formule.id, input }, fini);
    else creer.mutate({ chefProfileId: chef.id, input }, fini);
  }

  const reservations = formule?.bookingsCount ?? 0;

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={envoyer}
      size="lg"
      pending={mutation.isPending}
      confirmDisabled={!valide}
      error={erreur}
      title={formule ? `Modifier « ${formule.name} »` : `Ajouter une formule à ${chef.nom}`}
      lead={`Formule de ${chef.nom}, prévenu(e) dans son espace.`}
      confirmLabel={formule ? "Enregistrer" : "Ajouter la formule"}
    >
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Champ label="Nom" className="sm:col-span-2">
          <input value={nom} onChange={(e) => setNom(e.target.value)} className="input-base" />
        </Champ>
        <Champ label="Durée">
          <span className="flex items-center gap-2">
            <input
              inputMode="numeric"
              value={heures}
              onChange={(e) => setHeures(e.target.value)}
              aria-label="Heures"
              className="input-base w-20"
            />
            <span className="text-sm text-ink-mid">h</span>
            <input
              inputMode="numeric"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              aria-label="Minutes"
              className="input-base w-20"
            />
            <span className="text-sm text-ink-mid">min</span>
          </span>
        </Champ>
        <Champ label="Plats compris">
          <input
            inputMode="numeric"
            value={plats}
            onChange={(e) => setPlats(e.target.value)}
            className="input-base"
          />
        </Champ>
        <Champ label="Personnes comprises">
          <input
            inputMode="numeric"
            value={personnes}
            onChange={(e) => setPersonnes(e.target.value)}
            placeholder="Règle des réservations"
            className="input-base"
          />
        </Champ>
        <Champ label="Par personne en plus (€ TTC)">
          <input
            inputMode="decimal"
            value={parPersonne}
            onChange={(e) => setParPersonne(e.target.value)}
            placeholder="Règle des réservations"
            className="input-base"
          />
        </Champ>
        <Champ label="Prix (€ TTC)">
          <input
            inputMode="decimal"
            value={prix}
            onChange={(e) => setPrix(e.target.value)}
            aria-invalid={(prix.trim() !== "" && prixCents == null) || undefined}
            className="input-base"
          />
        </Champ>
        <div>
          <span className="field-label">Détail</span>
          {prixCents != null && vatRateBps != null ? (
            <p className="pt-2 text-[13px] tabular-nums text-ink-mid">
              {eurosCents(htDe(prixCents, vatRateBps))} HT · TVA {taux(vatRateBps)}{" "}
              {eurosCents(prixCents - htDe(prixCents, vatRateBps))}
              <span className="block text-ink-soft">
                {eurosCents(apresCredit(prixCents))} après crédit d&apos;impôt
              </span>
            </p>
          ) : (
            <p className="pt-2 text-[13px] text-ink-soft">Saisissez le prix TTC.</p>
          )}
        </div>
        <label className="flex items-center gap-3 text-sm text-navy sm:col-span-2">
          <button
            type="button"
            role="switch"
            aria-checked={courses}
            onClick={() => setCourses((v) => !v)}
            className={cn(
              "hit relative h-6 w-11 shrink-0 rounded-full transition-colors",
              courses ? "bg-terra" : "bg-cream-deep",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "absolute top-1 h-4 w-4 rounded-full bg-white transition-transform",
                courses ? "translate-x-6" : "translate-x-1",
              )}
            />
          </button>
          Courses faites par le batch cooker
        </label>
        {courses && (
          <Champ label="Frais de courses (€ TTC)">
            <input
              inputMode="decimal"
              value={frais}
              onChange={(e) => setFrais(e.target.value)}
              className="input-base"
            />
          </Champ>
        )}
      </div>
      {formule && reservations > 0 && (
        <p className="mt-4 rounded-lg bg-cream-soft px-3 py-2 text-[12px] text-ink-mid">
          Le nouveau prix vaut pour les prochaines réservations. Les {reservations} déjà
          prises gardent leur montant.
        </p>
      )}
    </ConfirmDialog>
  );
}

function Champ({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}
