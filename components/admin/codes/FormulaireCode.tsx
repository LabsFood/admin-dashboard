"use client";

import { useId, useState, type FormEvent } from "react";
import Drawer from "@/components/ui/Drawer";
import { useToast } from "@/components/ui/Toaster";
import { AlertBanner } from "@/components/uistacks/alert-banner";
import { Button } from "@/components/uistacks/button";
import { useAdminChefs } from "@/lib/api/chefs";
import {
  useCreatePromoCode,
  useUpdatePromoCode,
  type PromoAudience,
  type PromoCode,
  type PromoCodePatch,
  type PromoKind,
} from "@/lib/api/codes";
import { adminErrorMessage } from "@/lib/api/errors";
import { aujourdhui, centiemes, codePropre, entier, enTexte, jourLong, PUBLIC, reduction } from "./outils";
import { Champ, Obligatoire, Selection } from "./pieces";
import QuiGagneQuoi from "./QuiGagneQuoi";

/** Les bornes de l'API, dans l'unité du champ (points de base ou centimes). */
const MAXIMUM: Record<PromoKind, number> = { percent: 5_000, amount: 30_000, commission: 10_000 };
const PUBLICS = (Object.keys(PUBLIC) as PromoAudience[]).map((id) => ({ id, label: PUBLIC[id] }));

/** Créer un code promo, ou en changer un. Ce qui change vaut pour les prochaines réservations. */
export default function FormulaireCode({
  code,
  onClose,
  onArreter,
  onSupprimer,
}: {
  /** Absent : un nouveau code. */
  code?: PromoCode;
  onClose: () => void;
  onArreter: (code: PromoCode) => void;
  onSupprimer: (code: PromoCode) => void;
}) {
  const toast = useToast();
  const creer = useCreatePromoCode();
  const modifier = useUpdatePromoCode();
  const chefs = useAdminChefs({ state: "online", limit: 100 });
  const formulaire = useId();
  const lieux = useId();

  const [nom, setNom] = useState(code?.code ?? "");
  const [enEuros, setEnEuros] = useState(code?.kind === "amount");
  const [valeur, setValeur] = useState(enTexte(code?.value ?? null));
  const [minimum, setMinimum] = useState(enTexte(code?.minOrderCents ?? null));
  const [du, setDu] = useState(code?.startsOn ?? "");
  const [au, setAu] = useState(code?.endsOn ?? "");
  const [total, setTotal] = useState(code ? String(code.maxUses) : "");
  const [parPersonne, setParPersonne] = useState(
    code ? (code.maxPerPerson?.toString() ?? "") : "1",
  );
  const [public_, setPublic] = useState<PromoAudience>(code?.audience ?? "new_clients");
  const [lieu, setLieu] = useState(code?.chef?.displayName ?? code?.city ?? "");
  const [envoye, setEnvoye] = useState(false);

  const utilise = !!code && code.usedCount > 0;
  const pourChefs = public_ === "new_chefs";
  const kind: PromoKind = pourChefs ? "commission" : enEuros ? "amount" : "percent";

  const value = centiemes(valeur);
  const valeurOk = value !== null && value > 0 && value <= MAXIMUM[kind];
  const minOrderCents = minimum.trim() ? centiemes(minimum) : null;
  const maxUses = entier(total);
  const maxPerPerson = parPersonne.trim() ? entier(parPersonne) : null;
  const nomPropre = codePropre(nom);

  const erreurs = {
    nom: !/^[A-Z0-9-]{4,24}$/.test(nomPropre) && "De 4 à 24 lettres ou chiffres.",
    valeur: !valeurOk && `Jusqu’à ${reduction(kind, MAXIMUM[kind])}.`,
    minimum: !!minimum.trim() && minOrderCents === null && "Un montant, par exemple 100.",
    du: !du && "Choisissez le premier jour.",
    au: !au ? "Choisissez le dernier jour." : !!du && au < du && "Avant le premier jour.",
    total: (!maxUses || maxUses > 100_000) && "Un nombre, à partir de 1.",
    parPersonne:
      !!parPersonne.trim() && (!maxPerPerson || maxPerPerson > 1000) && "Un nombre, à partir de 1.",
  };
  const valable = !Object.values(erreurs).some(Boolean);
  const voir = (e: string | false) => (envoye ? e : false);
  const avant = (change: boolean, texte: string) => (code && change ? `Avant : ${texte}` : undefined);

  const enCours = creer.isPending || modifier.isPending;
  const erreur = creer.error ?? modifier.error;

  const envoyer = (e: FormEvent) => {
    e.preventDefault();
    setEnvoye(true);
    if (!valable || enCours) return;
    const chef = pourChefs
      ? undefined
      : (chefs.data?.data.find((c) => c.displayName === lieu.trim()) ??
        // Un batch cooker hors ligne reste celui du code tant que le champ n'a pas bougé.
        (code?.chef?.displayName === lieu.trim() ? code.chef : undefined));
    const saisie = {
      code: nomPropre,
      value: value!,
      minOrderCents: pourChefs ? null : minOrderCents,
      startsOn: du,
      endsOn: au,
      maxUses: maxUses!,
      maxPerPerson,
      audience: public_,
      city: pourChefs || chef ? null : lieu.trim() || null,
      chefProfileId: chef?.id ?? null,
    };
    const fini = (titre: string) => () => {
      toast.success(titre);
      onClose();
    };
    if (!code) {
      creer.mutate({ ...saisie, kind }, { onSuccess: fini(`Code ${nomPropre} créé`) });
      return;
    }
    // Seulement ce qui change : renvoyer la date de fin relancerait un code arrêté.
    const connu: typeof saisie = { ...code, chefProfileId: code.chef?.id ?? null };
    const patch = Object.fromEntries(
      (Object.keys(saisie) as (keyof typeof saisie)[])
        .filter((k) => saisie[k] !== connu[k])
        .map((k) => [k, saisie[k]]),
    ) as PromoCodePatch;
    if (Object.keys(patch).length === 0) return onClose();
    modifier.mutate({ id: code.id, ...patch }, { onSuccess: fini(`Code ${nomPropre} enregistré`) });
  };

  return (
    <Drawer
      open
      onClose={onClose}
      eyebrow="Campagne"
      title={code ? `Modifier ${code.code}` : "Créer un code promo"}
      footer={
        <div className="space-y-3">
          {erreur && (
            <p role="alert" className="text-[13px] text-danger">
              {adminErrorMessage(erreur)}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" form={formulaire} loading={enCours}>
              {code ? "Enregistrer" : "Créer le code"}
            </Button>
          </div>
        </div>
      }
    >
      <form id={formulaire} noValidate onSubmit={envoyer} className="space-y-4">
        {utilise ? (
          <AlertBanner variant="info" title={`Déjà utilisé ${code.usedCount} fois`}>
            Vos changements valent pour les prochaines réservations seulement.
          </AlertBanner>
        ) : (
          <Obligatoire />
        )}
        <Champ
          label="Code"
          required
          value={nom}
          onChange={setNom}
          disabled={utilise}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          maxLength={40}
          className="uppercase"
          aide={
            utilise
              ? "Ne change plus après usage."
              : pourChefs
                ? "Ce que le batch cooker saisit. Lettres et chiffres."
                : "Ce que le client saisit. Lettres et chiffres."
          }
          erreur={voir(erreurs.nom)}
        />
        <div className="grid grid-cols-2 items-start gap-3">
          <Champ
            label="Réduction"
            required
            inputMode="decimal"
            value={valeur}
            onChange={setValeur}
            unite={
              code || pourChefs ? (
                kind === "amount" ? "€" : "%"
              ) : (
                <select
                  aria-label="Unité de la réduction"
                  value={enEuros ? "€" : "%"}
                  onChange={(e) => setEnEuros(e.target.value === "€")}
                  className="cursor-pointer rounded bg-transparent py-1 text-sm font-semibold text-navy"
                >
                  <option>%</option>
                  <option>€</option>
                </select>
              )
            }
            aide={
              avant(value !== code?.value, code ? reduction(code.kind, code.value) : "") ??
              (pourChefs ? "Sur la commission." : undefined)
            }
            erreur={voir(erreurs.valeur)}
          />
          <Champ
            label="Commande minimum"
            inputMode="decimal"
            value={pourChefs ? "" : minimum}
            onChange={setMinimum}
            disabled={pourChefs}
            unite="€"
            erreur={voir(erreurs.minimum)}
          />
          <Champ
            label="Du"
            required
            type="date"
            value={du}
            onChange={setDu}
            aide={avant(du !== code?.startsOn, code ? jourLong(code.startsOn) : "")}
            erreur={voir(erreurs.du)}
          />
          <Champ
            label="Au"
            required
            type="date"
            min={du || aujourdhui()}
            value={au}
            onChange={setAu}
            aide={avant(au !== code?.endsOn, code ? jourLong(code.endsOn) : "")}
            erreur={voir(erreurs.au)}
          />
          <Champ
            label="Utilisations au total"
            required
            inputMode="numeric"
            value={total}
            onChange={setTotal}
            aide={avant(
              maxUses !== code?.maxUses,
              !code
                ? ""
                : utilise
                  ? `${code.maxUses}, dont ${code.usedCount} déjà prises`
                  : String(code.maxUses),
            )}
            erreur={voir(erreurs.total)}
          />
          <Champ
            label="Par personne"
            inputMode="numeric"
            value={parPersonne}
            onChange={setParPersonne}
            aide={parPersonne.trim() ? undefined : "Sans limite."}
            erreur={voir(erreurs.parPersonne)}
          />
          <Selection
            label="Pour qui"
            requis
            value={public_}
            onChange={setPublic}
            // Un code garde sa nature : une réduction client ne devient pas une remise de commission.
            options={
              code ? PUBLICS.filter((p) => (p.id === "new_chefs") === (code.audience === "new_chefs")) : PUBLICS
            }
          />
          <Champ
            label="Ville ou batch cooker"
            value={pourChefs ? "" : lieu}
            onChange={setLieu}
            disabled={pourChefs}
            list={lieux}
            maxLength={120}
            autoComplete="off"
            aide={pourChefs ? "Seulement pour les clients." : lieu.trim() ? undefined : "Vide : partout."}
          />
          <datalist id={lieux}>
            {(chefs.data?.data ?? []).map((c) => (
              <option key={c.id} value={c.displayName}>
                Batch cooker{c.city ? `, ${c.city}` : ""}
              </option>
            ))}
          </datalist>
        </div>
        <QuiGagneQuoi kind={kind} value={valeurOk ? value : null} sessions={maxUses} />
        {code && (
          <div className="card divide-y divide-[rgba(0,35,75,0.08)] px-4">
            {code.state !== "ended" && (
              <Geste titre="Arrêter maintenant" detail="Le code ne marche plus dès aujourd’hui.">
                <Button variant="outline" size="sm" onClick={() => onArreter(code)}>
                  Arrêter
                </Button>
              </Geste>
            )}
            <Geste
              titre="Supprimer le code"
              detail="Il quitte la liste. Les factures déjà faites le gardent."
            >
              <Button variant="destructive" size="sm" onClick={() => onSupprimer(code)}>
                Supprimer
              </Button>
            </Geste>
          </div>
        )}
      </form>
    </Drawer>
  );
}

function Geste({
  titre,
  detail,
  children,
}: {
  titre: string;
  detail: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <p className="text-[13px] text-ink-mid">
        <span className="block font-semibold text-navy">{titre}</span>
        {detail}
      </p>
      {children}
    </div>
  );
}
