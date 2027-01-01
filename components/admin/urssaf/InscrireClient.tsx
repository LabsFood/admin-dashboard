"use client";

import { AlertTriangle, Check } from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toaster";
import { dateCourte } from "@/components/money/transactions/outils";
import { adminErrorMessage } from "@/lib/api/errors";
import { useInscrireClient, useVerification, type UrssafClient } from "@/lib/api/urssaf";
import { CONTROLES, corrigeable, motif } from "./correction";

/** Vérifie le formulaire, puis inscrit le client ou propose de corriger. */
export default function InscrireClient({
  client,
  onClose,
  onCorriger,
  onRelancer,
}: {
  client: UrssafClient | null;
  onClose: () => void;
  onCorriger: (c: UrssafClient) => void;
  onRelancer: (c: UrssafClient) => void;
}) {
  const toast = useToast();
  const verification = useVerification(client?.userId ?? null);
  const inscrire = useInscrireClient();
  const nom = client?.name ?? "ce client";
  const v = verification.data;
  const aCorriger = (v?.problems.length ?? 0) > 0;
  const parNous = aCorriger && v!.problems.every((p) => corrigeable(p.field));

  const fermer = () => {
    inscrire.reset();
    onClose();
  };
  const demander = () => {
    onRelancer(client!);
    fermer();
  };
  const confirmer = () => {
    if (!client) return;
    if (parNous) {
      onCorriger(client);
      fermer();
    } else if (aCorriger) {
      demander();
    } else {
      inscrire.mutate(client.userId, {
        onSuccess: () => {
          toast.success(`Inscription faite : ${nom}`, "L'URSSAF lui envoie un e-mail à valider.");
          fermer();
        },
      });
    }
  };

  return (
    <ConfirmDialog
      open={client !== null}
      onClose={fermer}
      onConfirm={confirmer}
      pending={inscrire.isPending}
      confirmDisabled={!v}
      size={aCorriger ? "lg" : "md"}
      title={aCorriger ? `Le formulaire de ${nom} est à corriger` : `Inscrire ${nom} à l'URSSAF ?`}
      lead={
        !v
          ? "Vérification de son formulaire…"
          : aCorriger
            ? "L'URSSAF refuserait l'inscription en l'état : rien n'a été envoyé."
            : "Son formulaire est vérifié, il peut partir."
      }
      confirmLabel={parNous ? "Corriger moi-même" : aCorriger ? "Demander au client" : "Inscrire"}
      secondaire={
        parNous ? (
          <button type="button" onClick={demander} className="btn btn-outline">
            Demander au client
          </button>
        ) : null
      }
      error={
        verification.error
          ? adminErrorMessage(verification.error)
          : inscrire.error
            ? adminErrorMessage(inscrire.error)
            : null
      }
    >
      {verification.isPending && (
        <SkeletonGroup className="mt-4 space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-9" />
          ))}
        </SkeletonGroup>
      )}
      {v && (
        <>
          <ul className="mt-4 divide-y divide-[rgba(0,35,75,0.07)] rounded-xl bg-cream-soft px-4">
            <Controle ok titre="Formulaire rempli" detail={`le ${dateCourte(v.filledAt)}`} />
            {CONTROLES.map(({ titre, couvre }) => {
              const p = v.problems.find((x) => couvre(x.field));
              const detail = p
                ? motif(p.field, p.code)
                : titre === "Compte bancaire"
                  ? `finit par ${v.ibanLast4}`
                  : "";
              return <Controle key={titre} ok={!p} titre={titre} detail={detail} />;
            })}
          </ul>
          <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">
            {parNous
              ? "Corrigez vous-même si c'est rapide. Sinon, le client reçoit un e-mail et une notification avec le lien vers son formulaire."
              : aCorriger
                ? "Le client reçoit un e-mail et une notification avec le lien vers son formulaire."
                : "L'URSSAF enverra ensuite un e-mail au client, qu'il devra valider."}
          </p>
        </>
      )}
    </ConfirmDialog>
  );
}

function Controle({ ok, titre, detail }: { ok: boolean; titre: string; detail: string }) {
  return (
    <li className="flex min-h-11 items-center gap-2.5 py-2 text-[13px]">
      {ok ? (
        <Check className="h-4 w-4 shrink-0 text-success" aria-label="Bon" />
      ) : (
        <AlertTriangle className="h-4 w-4 shrink-0 text-danger" aria-label="À corriger" />
      )}
      <span className="shrink-0 font-semibold text-navy">{titre}</span>
      <span className={`ml-auto text-right ${ok ? "text-ink-soft" : "text-danger"}`}>{detail}</span>
    </li>
  );
}
