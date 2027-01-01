"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Flame,
  ShoppingBasket,
  Snowflake,
  Tags,
  Trash2,
} from "lucide-react";
import { Accordeon, Carte, Ligne, Lu, Pilules } from "./pieces";
import { ajouter, BORNES, deplacer, MAX_ELEMENTS, memeValeur, PAR_PAGE, type Element } from "./regles";
import type { EtatReglages } from "./useReglages";

const JOURS = Array.from({ length: BORNES.frais.max }, (_, i) => ({ valeur: i + 1, nom: String(i + 1) }));

/* Un code retiré reste sur les fiches qui le portent : c'est dit en tête de chaque liste. */
const LISTES = [
  {
    cle: "modes",
    titre: "Modes de réchauffage",
    Icon: Flame,
    usage: "Ce que le batch cooker coche sur sa fiche",
    effet: "Retirer un mode ne touche pas les fiches qui le portent, jusqu’à leur prochain enregistrement.",
    exemple: "Air fryer",
  },
  {
    cle: "rayons",
    titre: "Rayons des courses",
    Icon: ShoppingBasket,
    usage: "Dans l’ordre du parcours en magasin",
    effet: "L’ordre est celui des listes de courses. Un rayon retiré reste sur les ingrédients qui le portent.",
    exemple: "Produits bio",
  },
  {
    cle: "profils",
    titre: "Profils de recette",
    Icon: Tags,
    usage: "Ce qui aide un client à trouver un plat",
    effet: "Renommer un profil le change aussi en vitrine. En retirer un ne touche pas les fiches qui le portent.",
    exemple: "Sans cuisson",
  },
] as const;

export function Recettes({ r }: { r: EtatReglages }) {
  const jours = r.valeur("frais");
  return (
    <>
      <Carte titre="Conservation" Icon={Snowflake}>
        <Lu lecture={r.lectures.frais} valeur={jours} lignes={1}>
          {(j) => (
            <Ligne
              nom="Alerte « au frais », en jours"
              detail="Prévient au-delà, sans rien bloquer"
              aide="Les 4 jours par défaut restent à confirmer avec un référent hygiène."
              modifie={j !== r.lu("frais")}
            >
              <Pilules
                label="Alerte « au frais », en jours"
                value={j}
                onChange={(v) => r.changer("frais", v)}
                options={JOURS}
              />
            </Ligne>
          )}
        </Lu>
      </Carte>
      {LISTES.map(({ cle, titre, Icon, usage, effet, exemple }) => {
        const liste = r.valeur(cle);
        return (
          <Accordeon
            key={cle}
            titre={titre}
            Icon={Icon}
            resume={liste ? `${liste.length} sur ${MAX_ELEMENTS} · ${usage}` : usage}
            modifie={!memeValeur(liste, r.lu(cle))}
          >
            <Lu lecture={r.lectures[cle]} valeur={liste} lignes={PAR_PAGE}>
              {(l) => (
                <Tableau
                  titre={titre}
                  liste={l}
                  onChange={(v) => r.changer(cle, v)}
                  effet={effet}
                  exemple={exemple}
                />
              )}
            </Lu>
          </Accordeon>
        );
      })}
    </>
  );
}

/* Sur téléphone, les boutons passent sous le nom : il garde toute la largeur. */
const EMPILE =
  "max-md:[&_thead]:hidden max-md:[&_tbody_tr]:flex max-md:[&_tbody_tr]:flex-wrap max-md:[&_tbody_tr]:items-center max-md:[&_tbody_tr]:border-t max-md:[&_td]:border-0 max-md:[&_td:first-child]:w-14 max-md:[&_td:nth-child(2)]:flex-1 max-md:[&_td:nth-child(2)]:pr-5 max-md:[&_td:last-child]:w-full max-md:[&_td:last-child]:!pt-0";

function Tableau({
  titre,
  liste,
  onChange,
  effet,
  exemple,
}: {
  titre: string;
  liste: Element[];
  onChange: (liste: Element[]) => void;
  effet: string;
  exemple: string;
}) {
  const [pageVoulue, setPage] = useState(0);
  const [nouveau, setNouveau] = useState("");
  const pages = Math.ceil(liste.length / PAR_PAGE);
  // Un retrait ou « Annuler » peut vider la dernière page.
  const page = Math.min(pageVoulue, pages - 1);
  const debut = page * PAR_PAGE;
  const plein = liste.length >= MAX_ELEMENTS;

  function poser() {
    const suite = ajouter(liste, nouveau);
    if (suite === liste) return;
    onChange(suite);
    setNouveau("");
    setPage(Math.ceil(suite.length / PAR_PAGE) - 1);
  }

  return (
    <>
      <p className="hairline border-t px-5 py-3 text-xs text-ink-mid">{effet}</p>
      <table className={`table [&_tr>*:first-child]:pl-5 [&_tr>*:last-child]:pr-5 ${EMPILE}`}>
        <thead>
          <tr>
            <th className="w-16">Ordre</th>
            <th>Nom affiché</th>
            <th className="w-32 !text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {liste.slice(debut, debut + PAR_PAGE).map((e, k) => {
            const i = debut + k;
            const actions = [
              { nom: "Monter", Icon: ArrowUp, off: i === 0, faire: () => onChange(deplacer(liste, i, -1)) },
              {
                nom: "Descendre",
                Icon: ArrowDown,
                off: i === liste.length - 1,
                faire: () => onChange(deplacer(liste, i, 1)),
              },
              {
                nom: "Retirer",
                Icon: Trash2,
                off: liste.length === 1,
                faire: () => onChange(liste.filter((_, j) => j !== i)),
              },
            ];
            return (
              <tr key={e.code}>
                <td className="text-ink-soft">{i + 1}</td>
                <td className="!py-1.5">
                  <input
                    value={e.label}
                    maxLength={60}
                    onChange={(ev) =>
                      onChange(liste.map((x, j) => (j === i ? { ...x, label: ev.target.value } : x)))
                    }
                    aria-label={`Nom affiché, ligne ${i + 1}`}
                    aria-invalid={!e.label.trim()}
                    className="input-base"
                  />
                </td>
                <td className="!py-1.5">
                  <span className="flex justify-end">
                    {actions.map(({ nom, Icon, off, faire }) => (
                      <button
                        key={nom}
                        type="button"
                        onClick={faire}
                        disabled={off}
                        aria-label={`${nom} : ${e.label}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-ink-mid hover:bg-cream-soft focus-visible:outline-2 focus-visible:outline-navy disabled:opacity-30"
                      >
                        <Icon className="h-4 w-4" aria-hidden />
                      </button>
                    ))}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="hairline flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3">
        {plein ? (
          <p className="text-xs text-ink-mid">La liste est pleine ({MAX_ELEMENTS} au plus).</p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              poser();
            }}
            className="flex min-w-60 flex-1 gap-2 sm:max-w-sm"
          >
            <input
              value={nouveau}
              maxLength={60}
              onChange={(e) => setNouveau(e.target.value)}
              placeholder={`Ajouter, ex. ${exemple}`}
              aria-label={`Ajouter dans ${titre}`}
              className="input-base"
            />
            <button type="submit" disabled={!nouveau.trim()} className="btn btn-outline">
              Ajouter
            </button>
          </form>
        )}
        {pages > 1 && (
          <Pilules
            label={`Page : ${titre}`}
            value={page}
            onChange={setPage}
            options={Array.from({ length: pages }, (_, n) => ({ valeur: n, nom: String(n + 1) }))}
          />
        )}
      </div>
    </>
  );
}
