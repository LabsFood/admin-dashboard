"use client";

import { useState, type ReactNode } from "react";
import { Pencil, Plus, X } from "lucide-react";
import InfoPopover from "@/components/ui/InfoPopover";
import { useToast } from "@/components/ui/Toaster";
import type { ClientView } from "@/lib/api/adapt";
import { useUpdateClient } from "@/lib/api/admin";
import { adminErrorMessage } from "@/lib/api/errors";
import { useAllergens } from "@/lib/api/referentials";
import { cn } from "@/lib/utils";
import { Carte } from "./Carte";

/** Le profil culinaire, dans l'ordre où le client le remplit. */
const PREFS = [
  { key: "dietaryPreferences", title: "Régimes", tone: "teal" },
  { key: "dislikes", title: "N'aime pas", tone: "danger" },
  { key: "favorites", title: "Favoris", tone: "teal" },
] as const;

type PrefKey = (typeof PREFS)[number]["key"];

/**
 * Les suggestions de la page profil du client (batchcooking-web). Il écrit des
 * libellés, pas des codes : une correction doit se lire comme ce qu'il a
 * lui-même écrit.
 */
const SUGGEST: Record<PrefKey, string[]> = {
  dietaryPreferences: ["Végétarien", "Vegan", "Sans-porc", "Sans-bœuf", "Halal", "Casher", "Sans-gluten", "Sans-lactose"],
  dislikes: [],
  favorites: ["Risotto", "Curry", "Lasagnes", "Tajine", "Wok", "Saumon", "Pad thaï"],
};

/** Allergies, régimes, goûts et note cuisine. L'admin corrige les goûts, jamais les allergies. */
export default function ProfilCulinaire({ id, client }: { id: string; client: ClientView }) {
  const [editing, setEditing] = useState(false);
  const note = client.kitchenNotes?.trim();

  return (
    <Carte
      titre="Profil culinaire"
      action={
        !editing &&
        !client.archived && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="btn btn-sm btn-outline min-h-10"
          >
            <Pencil className="h-3 w-3" aria-hidden /> Modifier
          </button>
        )
      }
    >
      <div className="mt-3">
        <AllergyBlock client={client} />
        {editing ? (
          <PrefsEditor id={id} client={client} onDone={() => setEditing(false)} />
        ) : (
          <>
            {PREFS.map((p) => (
              <PrefBlock key={p.key} title={p.title} items={client[p.key]} tone={p.tone} />
            ))}
            {client.spiceLevel > 0 && (
              <Texte titre="Piment">{client.spiceLevel} sur 5</Texte>
            )}
            <Texte titre="Note cuisine">
              {note || <span className="text-ink-soft">Aucune note.</span>}
            </Texte>
          </>
        )}
      </div>
    </Carte>
  );
}

function Texte({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <div className="mt-3">
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-soft">{titre}</p>
      <p className="text-sm text-navy [overflow-wrap:anywhere]">{children}</p>
    </div>
  );
}

const jour = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" });

/**
 * Recettes lot 1 : les allergies, déclarées par le client seul, avec son
 * consentement. Lues ici seulement, jamais modifiées depuis la console.
 */
function AllergyBlock({ client }: { client: ClientView }) {
  const allergens = useAllergens().data ?? [];
  const label = (code: string) => allergens.find((a) => a.code === code)?.label ?? code;
  const items = [...client.allergies.map(label), ...client.customAllergies];
  return (
    <div className="mb-3">
      <p className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-ink-soft">
        Allergies
        <InfoPopover label="Qui renseigne les allergies ?">
          Des données de santé : seul le client les déclare et les modifie, depuis son
          profil.
        </InfoPopover>
      </p>
      {client.archived ? (
        <p className="text-xs text-ink-mid">Effacées à la suppression du compte.</p>
      ) : !client.allergiesDeclaredAt ? (
        <p className="text-xs font-semibold text-danger">
          Jamais déclarées : aucun menu ne peut être validé.
        </p>
      ) : (
        <>
          {client.allergiesNone ? (
            <p className="text-xs text-ink-mid">Aucune allergie.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {items.map((it) => (
                <span
                  key={it}
                  className="rounded-full bg-danger-soft px-2.5 py-0.5 text-xs font-medium text-danger"
                >
                  {it}
                </span>
              ))}
            </div>
          )}
          <p className="mt-1 text-xs text-ink-soft">
            Déclarées le {jour(client.allergiesDeclaredAt)}
            {client.healthConsentAt && ` · consentement du ${jour(client.healthConsentAt)}`}
          </p>
        </>
      )}
    </div>
  );
}

function PrefBlock({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: "teal" | "danger";
}) {
  if (items.length === 0) return null;
  return (
    <div className="mb-2.5">
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-soft">
        {title}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {items.map((it) => (
          <span
            key={it}
            className={
              tone === "teal"
                ? "rounded-full bg-teal-pale px-2.5 py-0.5 text-xs font-medium text-teal"
                : "rounded-full bg-danger-soft px-2.5 py-0.5 text-xs font-medium text-danger"
            }
          >
            {it}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * L'admin corrige le profil culinaire à la place du client (A-17). Seules les
 * listes changées partent : l'API journalise chaque champ envoyé, avant et
 * après, et le journal doit dire ce qui a vraiment été corrigé.
 */
function PrefsEditor({
  id,
  client,
  onDone,
}: {
  id: string;
  client: ClientView;
  onDone: () => void;
}) {
  const update = useUpdateClient(id);
  const toast = useToast();
  const [lists, setLists] = useState<Record<PrefKey, string[]>>(() => ({
    dietaryPreferences: client.dietaryPreferences,
    dislikes: client.dislikes,
    favorites: client.favorites,
  }));

  function save() {
    const patch = Object.fromEntries(
      PREFS.filter((p) => lists[p.key].join("\n") !== client[p.key].join("\n")).map(
        (p) => [p.key, lists[p.key]],
      ),
    );
    if (Object.keys(patch).length === 0) return onDone();
    update.mutate(patch, {
      onSuccess: () => {
        toast.success("Profil culinaire corrigé");
        onDone();
      },
      onError: (e) => toast.error("La correction n'est pas enregistrée", adminErrorMessage(e)),
    });
  }

  return (
    <div className="space-y-4">
      {PREFS.map((p) => (
        <TagsField
          key={p.key}
          title={p.title}
          tone={p.tone}
          items={lists[p.key]}
          suggestions={SUGGEST[p.key]}
          onChange={(items) => setLists((l) => ({ ...l, [p.key]: items }))}
        />
      ))}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={save}
          disabled={update.isPending}
          className="btn btn-sm btn-navy"
        >
          {update.isPending ? "Enregistrement…" : "Enregistrer"}
        </button>
        <button
          type="button"
          onClick={onDone}
          disabled={update.isPending}
          className="btn btn-sm btn-ghost"
        >
          Annuler
        </button>
      </div>
    </div>
  );
}

function TagsField({
  title,
  tone,
  items,
  suggestions,
  onChange,
}: {
  title: string;
  tone: "teal" | "danger";
  items: string[];
  suggestions: string[];
  onChange: (items: string[]) => void;
}) {
  const [draft, setDraft] = useState("");

  function add(value: string) {
    const v = value.trim();
    if (v && !items.some((i) => i.toLowerCase() === v.toLowerCase())) {
      onChange([...items, v]);
    }
    setDraft("");
  }

  return (
    <div>
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-soft">
        {title}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {items.map((it) => (
          <span
            key={it}
            className={cn(
              "inline-flex items-center gap-1 rounded-full py-0.5 pl-2.5 pr-1.5 text-xs font-medium",
              tone === "teal" ? "bg-teal-pale text-teal" : "bg-danger-soft text-danger",
            )}
          >
            {it}
            <button
              type="button"
              onClick={() => onChange(items.filter((i) => i !== it))}
              aria-label={`Retirer ${it}`}
              className="rounded-full p-0.5 hover:bg-white/60"
            >
              <X className="h-3 w-3" aria-hidden />
            </button>
          </span>
        ))}
        {suggestions
          .filter((s) => !items.includes(s))
          .map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className="inline-flex items-center gap-1 rounded-full border border-dashed border-[rgba(0,35,75,0.2)] px-2.5 py-0.5 text-xs text-ink-mid hover:border-navy/40 hover:text-navy"
            >
              <Plus className="h-3 w-3" aria-hidden /> {s}
            </button>
          ))}
      </div>
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add(draft);
          }
        }}
        // Tapé sans Entrée puis « Enregistrer » : la saisie compte quand même.
        onBlur={() => add(draft)}
        placeholder="Autre… puis Entrée"
        aria-label={`Ajouter — ${title}`}
        className="input-base mt-1.5 py-1.5 text-xs"
      />
    </div>
  );
}
