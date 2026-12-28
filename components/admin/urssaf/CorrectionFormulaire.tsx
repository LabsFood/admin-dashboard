"use client";

import { useState } from "react";
import { AlertTriangle, Check, ChevronDown, Loader2, Lock } from "lucide-react";
import Drawer from "@/components/ui/Drawer";
import InfoPopover from "@/components/ui/InfoPopover";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage, fieldErrors } from "@/lib/api/errors";
import { useUrssafDossier, type RevealedDossier } from "@/lib/api/money";
import {
  useCorrigerFormulaire,
  useInscrireClient,
  useVerification,
  type UrssafClient,
  type Verification,
} from "@/lib/api/urssaf";
import {
  CHAMPS,
  champsChanges,
  corrigeable,
  deForme,
  formulaireDe,
  motif,
  nomsDesChamps,
  valeursDe,
  type Champ,
} from "./correction";
import { quand } from "./outils";

/**
 * Corriger le formulaire URSSAF à la place du client (MajorD, 28/12) : une virgule ou un
 * espace tout de suite, le reste avec son accord. Jamais son compte bancaire. L'API garde
 * qui a corrigé, quand, quels champs et l'accord coché ; le client est prévenu.
 */
export default function CorrectionFormulaire({
  client,
  onClose,
}: {
  client: UrssafClient | null;
  onClose: () => void;
}) {
  const id = client?.userId ?? null;
  const dossier = useUrssafDossier(null, id);
  const verification = useVerification(id);
  const erreur = dossier.error ?? verification.error;

  return (
    <Drawer
      open={client !== null}
      onClose={onClose}
      eyebrow="Formulaire URSSAF"
      title={`Corriger pour ${client?.name ?? "ce client"}`}
    >
      {erreur ? (
        <div className="card p-5 text-sm text-ink-mid">
          <p className="font-semibold text-navy">Formulaire illisible</p>
          <p className="mt-1">{adminErrorMessage(erreur)}</p>
        </div>
      ) : client && dossier.data && verification.data ? (
        <Formulaire
          key={dossier.data.updatedAt}
          client={client}
          lu={dossier.data}
          verification={verification.data}
          onClose={onClose}
        />
      ) : (
        <SkeletonGroup className="card space-y-3 p-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </SkeletonGroup>
      )}
    </Drawer>
  );
}

const TOUS = Object.keys(CHAMPS) as Champ[];

function Formulaire({
  client,
  lu,
  verification,
  onClose,
}: {
  client: UrssafClient;
  lu: RevealedDossier;
  verification: Verification;
  onClose: () => void;
}) {
  const toast = useToast();
  const corriger = useCorrigerFormulaire();
  const inscrire = useInscrireClient();
  // Figé à l'ouverture : une relecture en arrière-plan ne change pas ce qu'on compare.
  const [avant] = useState(() => valeursDe(lu.dossier));
  const [v, setV] = useState(avant);
  const [accord, setAccord] = useState(false);
  const [refus, setRefus] = useState<{ v: typeof avant; motifs: Record<string, string> }>({
    v: avant,
    motifs: Object.fromEntries(
      verification.problems.map((p) => [p.field, motif(p.field, p.code)]),
    ),
  });
  const enCours = corriger.isPending || inscrire.isPending;

  // Un refus tient tant que le champ n'a pas bougé ; un champ requis vide aussi.
  const ko = (c: Champ) =>
    CHAMPS[c].requis && !v[c].trim()
      ? "À remplir."
      : refus.motifs[c] && refus.v[c] === v[c]
        ? refus.motifs[c]
        : undefined;

  const aCorriger = new Set<Champ>(
    verification.problems.map((p) => p.field).filter(corrigeable) as Champ[],
  );
  if (aCorriger.has("address.line1")) aCorriger.add("address.line2");
  const reste = TOUS.filter((c) => !aCorriger.has(c));
  const [ouvert, setOuvert] = useState(aCorriger.size === 0);

  const change = champsChanges(avant, v).length > 0;
  const forme = deForme(avant, v, verification.problems.some((p) => p.field === "email"));
  const pret = change && !TOUS.some(ko) && (forme || accord) && !enCours;

  const enregistrer = async (puisInscrire: boolean) => {
    try {
      await corriger.mutateAsync({
        userId: client.userId,
        form: formulaireDe(lu.dossier, v),
        clientAgreed: !forme && accord,
        basedOn: lu.updatedAt,
      });
    } catch (e) {
      const motifs = Object.fromEntries(fieldErrors(e).map((x) => [x.field, motif(x.field, x.code)]));
      setRefus({ v, motifs });
      if (Object.keys(motifs).length) setOuvert(true);
      toast.error("Correction non enregistrée", adminErrorMessage(e));
      return;
    }
    if (puisInscrire) {
      try {
        await inscrire.mutateAsync(client.userId);
        toast.success("Formulaire corrigé, inscription faite", "L'URSSAF lui envoie un e-mail à valider.");
      } catch (e) {
        toast.error("Formulaire corrigé, inscription non faite", adminErrorMessage(e));
      }
    } else {
      toast.success("Formulaire corrigé", "Le client est prévenu.");
    }
    onClose();
  };

  const champ = (c: Champ) => {
    const erreur = ko(c);
    return (
      <label key={c} className="block">
        <span className="field-label">
          {CHAMPS[c].label}
          {CHAMPS[c].requis && <span className="text-danger"> *</span>}
        </span>
        <input
          type={c === "birthDate" ? "date" : "text"}
          name={c}
          value={v[c]}
          autoComplete="off"
          onChange={(e) => setV({ ...v, [c]: e.target.value })}
          aria-invalid={!!erreur}
          className={`input-base ${erreur ? "!border-danger" : ""}`}
        />
        {erreur ? (
          <span className="mt-1 flex items-start gap-1.5 text-[13px] text-danger">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            {erreur}
          </span>
        ) : (
          v[c].trim() !== avant[c].trim() && (
            <span className="mt-1 flex items-start gap-1.5 text-[13px] text-ink-soft">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" aria-hidden />
              Avant : {avant[c] || "rien"}
            </span>
          )
        )}
      </label>
    );
  };

  return (
    <div className="space-y-5">
      {aCorriger.size > 0 && (
        <section>
          <h3 className="mb-2 text-sm font-semibold text-navy">À corriger</h3>
          <div className="card space-y-4 p-4">{TOUS.filter((c) => aCorriger.has(c)).map(champ)}</div>
        </section>
      )}

      {change && !forme && (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-warning-soft p-4 text-sm leading-relaxed text-navy">
          <input
            type="checkbox"
            checked={accord}
            onChange={(e) => setAccord(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0"
          />
          <span>
            <span className="font-semibold">
              Le client m&apos;a donné son accord.<span className="text-danger"> *</span>
            </span>
            <br />
            Vous changez une information, pas seulement sa ponctuation. Votre nom et cet accord
            sont gardés.
          </span>
        </label>
      )}
      {change && forme && (
        <p className="flex items-center gap-1 text-[13px] text-ink-mid">
          <Check className="mr-1 h-4 w-4 shrink-0 text-success" aria-hidden />
          Correction de forme : pas besoin de l&apos;accord du client.
          <InfoPopover label="Qu'est-ce qu'une correction de forme ?">
            Seuls des espaces, de la ponctuation ou l&apos;ordre des lignes d&apos;adresse ont changé.
          </InfoPopover>
        </p>
      )}

      <section>
        <button
          type="button"
          onClick={() => setOuvert(!ouvert)}
          aria-expanded={ouvert}
          className="flex min-h-10 w-full items-center justify-between text-sm font-semibold text-navy"
        >
          {aCorriger.size > 0 ? "Le reste du formulaire" : "Le formulaire"}
          <ChevronDown className={`h-4 w-4 ${ouvert ? "rotate-180" : ""}`} aria-hidden />
        </button>
        {ouvert && <div className="card mt-1 space-y-4 p-4">{reste.map(champ)}</div>}
      </section>

      <div className="space-y-2 text-[13px] leading-relaxed text-ink-soft">
        <p className="flex items-start gap-2">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Compte bancaire (finit par {verification.ibanLast4}) : seul le client peut le changer.
        </p>
        <p>Le client est prévenu de ce que vous avez corrigé.</p>
      </div>

      {verification.corrections.length > 0 && (
        <section>
          <h3 className="mb-2 text-sm font-semibold text-navy">Déjà corrigé</h3>
          <ul className="card divide-y divide-[rgba(0,35,75,0.06)]">
            {verification.corrections.map((c) => (
              <li key={c.at} className="px-4 py-2.5 text-[13px] leading-relaxed text-ink-mid">
                <span className="font-semibold text-navy">
                  {quand(c.at)} · {c.by ?? "Administrateur"}
                </span>
                <br />
                {nomsDesChamps(c.fields)}
                {c.clientAgreed ? " · avec l'accord du client" : " · correction de forme"}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="sticky -bottom-5 -mx-5 -mb-5 flex flex-wrap gap-2 border-t border-[rgba(0,35,75,0.08)] bg-paper px-5 py-4">
        <button
          type="button"
          disabled={!pret}
          onClick={() => void enregistrer(true)}
          className="btn btn-primary"
        >
          {enCours && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Enregistrer et inscrire
        </button>
        <button
          type="button"
          disabled={!pret}
          onClick={() => void enregistrer(false)}
          className="btn btn-outline"
        >
          Enregistrer
        </button>
      </div>
    </div>
  );
}
