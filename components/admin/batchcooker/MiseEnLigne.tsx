"use client";

import { useState } from "react";
import { AlertTriangle, Check, Eye, EyeOff, Loader2, Mail, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { useResendInvitation, useSetChefVerification, verificationMessage } from "@/lib/api/admin";
import { adminErrorMessage } from "@/lib/api/errors";

/* ── Mettre la vitrine en ligne ────────────────────────────────────────────── */

/**
 * Approuver une candidature ne met personne en ligne : c'est un second geste,
 * et c'est ici qu'on le fait.
 *
 * `enLigne` vient de la fiche du batch cooker (`GET /admin/chefs/{id}`).
 */
export function MiseEnLigne({
  chefProfileId,
  enLigne,
}: {
  chefProfileId: string;
  enLigne?: boolean;
}) {
  const verif = useSetChefVerification(chefProfileId);
  const [dernier, setDernier] = useState<"online" | "offline" | null>(null);

  const agir = (isActive: boolean) =>
    verif.mutate(
      { isActive },
      { onSuccess: () => setDernier(isActive ? "online" : "offline") },
    );

  // Après un aller-retour réussi, l'état affiché est celui qu'on vient de
  // poser : la candidature mettra un instant à se recharger.
  const etat = dernier ? dernier === "online" : enLigne;

  return (
    <div className="hairline mt-5 border-t pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[13px] font-semibold text-navy">
            {etat === undefined ? (
              "Vitrine publique"
            ) : etat ? (
              <>
                <Eye className="h-3.5 w-3.5 text-success" aria-hidden /> Vitrine en
                ligne
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5 text-ink-soft" aria-hidden /> Vitrine
                hors ligne
              </>
            )}
          </p>
          <p className="mt-0.5 max-w-prose text-xs leading-relaxed text-ink-soft">
            {etat === undefined
              ? "Tant qu'elle n'est pas en ligne, aucun client ne le voit ni ne peut le réserver. Les deux boutons sont sans danger à répéter."
              : etat
                ? "Les clients le voient sur la page des menus et peuvent le réserver."
                : "Personne ne le voit : il n'apparaît ni dans la semaine, ni dans une recherche."}
          </p>
        </div>
        <div className="flex gap-2">
          {etat !== true && (
            <button
              type="button"
              onClick={() => agir(true)}
              disabled={verif.isPending}
              className="btn btn-primary btn-sm"
            >
              {verif.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              Mettre en ligne
            </button>
          )}
          {etat !== false && (
            <button
              type="button"
              onClick={() => agir(false)}
              disabled={verif.isPending}
              className="btn btn-outline btn-sm"
            >
              {verif.isPending && etat === true ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <EyeOff className="h-3.5 w-3.5" />
              )}
              Retirer du public
            </button>
          )}
        </div>
      </div>

      {dernier && !verif.isPending && (
        <p className="mt-2 flex items-start gap-1.5 text-[12px] text-success">
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {dernier === "online"
            ? "Vitrine en ligne : les clients peuvent le réserver."
            : "Vitrine retirée : il n'apparaît plus aux clients."}
        </p>
      )}
      {verif.isError && (
        <p role="alert" className="mt-2 flex items-start gap-1.5 text-[12px] text-danger">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {verificationMessage(verif.error)}
        </p>
      )}
    </div>
  );
}

/* ── Petits blocs ──────────────────────────────────────────────────────────── */

/* ── Le lien de connexion ──────────────────────────────────────────────────── */

/**
 * Renvoyer son lien de connexion à un batch cooker.
 *
 * Il n'a pas de mot de passe à réinitialiser : son compte s'ouvre par un lien
 * reçu par email. Si ce lien n'est jamais arrivé — service d'envoi muet, boîte
 * pleine, adresse mal saisie — il ne peut rien faire seul, et nous croyons à
 * un candidat qui ne donne pas suite. C'était la fiche DEM-01.
 *
 * L'API dit si l'email est **parti** (`delivered`). On le répète tel quel :
 * un échec silencieux est exactement ce qu'on cherche à ne plus reproduire.
 */
export function LienConnexion({ userId, email }: { userId: string; email: string | null }) {
  const renvoyer = useResendInvitation();
  const r = renvoyer.data;

  return (
    <div className="hairline mt-4 border-t pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[13px] font-semibold text-navy">
            <Mail className="h-3.5 w-3.5 text-ink-soft" aria-hidden /> Lien de
            connexion
          </p>
          <p className="mt-0.5 max-w-prose text-xs leading-relaxed text-ink-soft">
            Son compte s&apos;ouvre par un lien reçu par email, jamais par un mot
            de passe. S&apos;il ne l&apos;a pas reçu, il ne peut rien faire seul.
          </p>
        </div>
        <button
          type="button"
          onClick={() => renvoyer.mutate(userId)}
          disabled={renvoyer.isPending}
          className="btn btn-outline btn-sm shrink-0"
        >
          {renvoyer.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
          ) : (
            <Send className="h-3.5 w-3.5" aria-hidden />
          )}
          Renvoyer le lien
        </button>
      </div>

      {r && (
        <p
          className={cn(
            "mt-2 flex items-start gap-1.5 text-[12px] leading-relaxed",
            r.delivered ? "text-success" : "text-danger",
          )}
        >
          {r.delivered ? (
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          ) : (
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          )}
          {r.delivered
            ? `Lien envoyé à ${r.sentTo}${
                r.expiresAt
                  ? `, valable jusqu'au ${new Date(r.expiresAt).toLocaleString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Europe/Paris",
                    })}`
                  : ""
              }.`
            : `L'email n'est pas parti vers ${r.sentTo || (email ?? "son adresse")}. Le service d'envoi est muet : prévenez l'équipe technique plutôt que de réessayer.`}
        </p>
      )}
      {renvoyer.isError && (
        <p role="alert" className="mt-2 flex items-start gap-1.5 text-[12px] text-danger">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {adminErrorMessage(renvoyer.error)}
        </p>
      )}
    </div>
  );
}
