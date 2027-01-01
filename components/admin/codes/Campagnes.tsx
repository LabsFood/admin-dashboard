"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { CalendarPlus, CircleStop, MoreHorizontal, Pencil, Plus, Trash2, type LucideIcon } from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toaster";
import { Button } from "@/components/uistacks/button";
import { IconButton } from "@/components/uistacks/icon-button";
import { Popover } from "@/components/uistacks/popover";
import {
  useDeletePromoCode,
  usePromoCodes,
  useStopPromoCode,
  useUpdatePromoCode,
  type PromoCode,
} from "@/lib/api/codes";
import { adminErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import FormulaireCode from "./FormulaireCode";
import { aujourdhui, ETAT_CODE, euros, jourLong, periode, PUBLIC, reduction, surQuoi } from "./outils";
import { Bloc, Champ, Code, Deux, Liste, Statut } from "./pieces";

type Geste = { quoi: "modifier" | "prolonger" | "arreter" | "supprimer"; code: PromoCode };

export default function Campagnes() {
  const [page, setPage] = useState(1);
  const codes = usePromoCodes(page);
  const [creation, setCreation] = useState(false);
  const [geste, setGeste] = useState<Geste | null>(null);
  const fermer = () => setGeste(null);

  const colonnes = useMemo<ColumnDef<PromoCode>[]>(
    () => [
      {
        header: "Code",
        cell: ({ row: { original: c } }) => (
          <Deux
            haut={<Code>{c.code}</Code>}
            bas={`${reduction(c.kind, c.value)} ${surQuoi(c.kind)}`}
          />
        ),
      },
      {
        header: "Dates",
        cell: ({ row: { original: c } }) => {
          const p = periode(c.startsOn, c.endsOn);
          return <Deux haut={p.jours} bas={p.annee} />;
        },
      },
      {
        header: "Pour qui",
        cell: ({ row: { original: c } }) => {
          const ou = c.chef?.displayName ?? c.city;
          return `${PUBLIC[c.audience]}${ou ? `, ${ou}` : ""}`;
        },
      },
      {
        header: "Utilisations",
        cell: ({ row: { original: c } }) => (
          <Deux haut={`${c.usedCount} sur ${c.maxUses}`} bas={nouveaux(c)} />
        ),
      },
      {
        header: "Coût",
        cell: ({ row: { original: c } }) => (
          <Deux
            haut={`${euros(c.costHtCents)} HT`}
            bas={c.costTtcCents === null ? "sur la commission" : `${euros(c.costTtcCents)} TTC`}
          />
        ),
      },
      {
        header: "Statut",
        cell: ({ row: { original: c } }) => <Statut {...ETAT_CODE[c.state]} />,
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row: { original: code } }) => (
          <span className="flex justify-end gap-1">
            <Button
              variant="outline"
              size="sm"
              leadingIcon={<Pencil />}
              aria-label={`Modifier ${code.code}`}
              onClick={() => setGeste({ quoi: "modifier", code })}
            >
              Modifier
            </Button>
            <Popover
              portal
              align="end"
              width={230}
              aria-label={`Actions sur ${code.code}`}
              trigger={
                <IconButton size="sm" aria-label={`Autres actions sur ${code.code}`}>
                  <MoreHorizontal />
                </IconButton>
              }
            >
              {({ close }) => {
                const choisir = (quoi: Geste["quoi"]) => () => {
                  close();
                  setGeste({ quoi, code });
                };
                return (
                  <div>
                    <Action Icon={CalendarPlus} onClick={choisir("prolonger")}>
                      Prolonger la durée
                    </Action>
                    {code.state !== "ended" && (
                      <Action Icon={CircleStop} onClick={choisir("arreter")}>
                        Arrêter maintenant
                      </Action>
                    )}
                    <Action Icon={Trash2} rouge onClick={choisir("supprimer")}>
                      Supprimer
                    </Action>
                  </div>
                );
              }}
            </Popover>
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <>
      <Bloc
        titre="Codes promo"
        aide="La réduction est toujours prise sur la commission de Lab’s Food."
        action={
          <Button size="sm" leadingIcon={<Plus />} onClick={() => setCreation(true)}>
            Créer un code
          </Button>
        }
      >
        <Liste
          requete={codes}
          colonnes={colonnes}
          page={page}
          onPage={setPage}
          nom="codes promo"
          vide="Aucun code promo pour l’instant."
        />
      </Bloc>
      {(creation || geste?.quoi === "modifier") && (
        <FormulaireCode
          code={geste?.code}
          onClose={() => {
            setCreation(false);
            fermer();
          }}
          onArreter={(code) => setGeste({ quoi: "arreter", code })}
          onSupprimer={(code) => setGeste({ quoi: "supprimer", code })}
        />
      )}
      {geste?.quoi === "prolonger" && <Prolonger code={geste.code} onClose={fermer} />}
      {geste?.quoi === "arreter" && <Arreter code={geste.code} onClose={fermer} />}
      {geste?.quoi === "supprimer" && <Supprimer code={geste.code} onClose={fermer} />}
    </>
  );
}

function nouveaux(c: PromoCode): string | undefined {
  if (c.newcomers === 0) return undefined;
  const s = c.newcomers > 1 ? "s" : "";
  return c.audience === "new_chefs"
    ? `${c.newcomers} batch cooker${s}`
    : `${c.newcomers} nouveau${s ? "x" : ""} client${s}`;
}

function Action({
  Icon,
  rouge,
  onClick,
  children,
}: {
  Icon: LucideIcon;
  rouge?: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] font-semibold hover:bg-cream-deep focus-visible:outline-2 focus-visible:outline-terra",
        rouge ? "text-danger" : "text-navy",
      )}
    >
      <Icon className="h-4 w-4" aria-hidden />
      {children}
    </button>
  );
}

function Prolonger({ code, onClose }: { code: PromoCode; onClose: () => void }) {
  const toast = useToast();
  const modifier = useUpdatePromoCode();
  const [au, setAu] = useState("");
  const mini = code.startsOn > aujourdhui() ? code.startsOn : aujourdhui();
  return (
    <ConfirmDialog
      open
      onClose={onClose}
      title={`Prolonger ${code.code}`}
      lead={`Il ${code.state === "ended" ? "s’est terminé" : "se termine"} le ${jourLong(code.stoppedAt ?? code.endsOn)}. ${
        code.state === "ended" ? "Il remarchera aussitôt." : ""
      }`}
      confirmLabel="Prolonger"
      confirmDisabled={!au || au < mini}
      pending={modifier.isPending}
      error={modifier.error && adminErrorMessage(modifier.error)}
      onConfirm={() =>
        modifier.mutate(
          { id: code.id, endsOn: au },
          {
            onSuccess: () => {
              toast.success(`${code.code} prolongé jusqu’au ${jourLong(au)}`);
              onClose();
            },
          },
        )
      }
    >
      <Champ label="Nouveau dernier jour" type="date" required min={mini} value={au} onChange={setAu} />
    </ConfirmDialog>
  );
}

function Arreter({ code, onClose }: { code: PromoCode; onClose: () => void }) {
  const toast = useToast();
  const arreter = useStopPromoCode();
  return (
    <ConfirmDialog
      open
      onClose={onClose}
      title={`Arrêter ${code.code} maintenant ?`}
      lead="Le code ne marche plus dès aujourd’hui. Les réservations déjà faites gardent leur réduction."
      confirmLabel="Arrêter le code"
      pending={arreter.isPending}
      error={arreter.error && adminErrorMessage(arreter.error)}
      onConfirm={() =>
        arreter.mutate(code.id, {
          onSuccess: () => {
            toast.success(`${code.code} est arrêté`);
            onClose();
          },
        })
      }
    />
  );
}

function Supprimer({ code, onClose }: { code: PromoCode; onClose: () => void }) {
  const toast = useToast();
  const supprimer = useDeletePromoCode();
  return (
    <ConfirmDialog
      open
      tone="danger"
      onClose={onClose}
      title={`Supprimer ${code.code} ?`}
      points={[
        "Le code ne marche plus et quitte la liste.",
        "Les réservations déjà faites gardent leur réduction.",
        "Les factures déjà faites gardent le code.",
      ]}
      confirmLabel="Supprimer le code"
      pending={supprimer.isPending}
      error={supprimer.error && adminErrorMessage(supprimer.error)}
      onConfirm={() =>
        supprimer.mutate(code.id, {
          onSuccess: () => {
            toast.success(`${code.code} est supprimé`);
            onClose();
          },
        })
      }
    />
  );
}
