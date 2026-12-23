"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, FileUp, Loader2, Play, RotateCw, ScrollText } from "lucide-react";
import Badge from "@/components/ui/Badge";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import InfoPopover from "@/components/ui/InfoPopover";
import SearchField from "@/components/ui/SearchField";
import { useToast } from "@/components/ui/Toaster";
import { adminErrorMessage } from "@/lib/api/errors";
import { PAYMENT_METHOD, centimes, useBackfillPaymentInvoices } from "@/lib/api/money";
import {
  useMissingSessionInvoices,
  type MissingSessionInvoice,
} from "@/lib/api/session-invoices";
import SessionInvoiceDialog from "../SessionInvoiceDialog";
import { Corps, Entete } from "./Cadre";
import { dateCourte } from "./outils";

/* ── Factures clients ──────────────────────────────────────────────────────── */

/** Ce que veut dire un code d'échec du rattrapage, pour qui doit décider quoi faire. */
const ECHEC_RATTRAPAGE: Record<string, string> = {
  P2002: "numéro pris par un paiement réglé au même moment : relancez",
  INVOICE_AMOUNT_INVALID: "montant nul ou invalide sur ce paiement",
};

/**
 * La facture A est émise au paiement. Seuls les paiements par carte réglés
 * avant son ouverture n'en ont pas : ce volet les compte, puis les émet.
 * Compter d'abord n'est pas une précaution de style — une facture émise ne se
 * retire plus.
 */
export function VoletFacturesClients() {
  const toast = useToast();
  const compter = useBackfillPaymentInvoices();
  const emettre = useBackfillPaymentInvoices();
  const [aEmettre, setAEmettre] = useState(false);
  const enAttente = compter.data?.pending;
  const resultat = emettre.data;

  const lancerComptage = () =>
    compter.mutate(true, {
      onError: (e) => toast.error("Comptage impossible", adminErrorMessage(e)),
    });

  return (
    <div className="space-y-5">
      <Entete
        Icon={ScrollText}
        titre="Factures clients"
        texte="Pour l’instant, Lab’s Food n’émet pas de facture : chaque séance réglée reçoit la sienne, téléversée ici ou depuis la fiche de la réservation, quel que soit le moyen de paiement. Le client la retrouve dans « Mes factures »."
      />

      <FacturesDeSeance />

      <div className="card space-y-4 p-5">
        <h3 className="flex items-center gap-1 font-display text-base font-bold text-navy">
          Rattrapage des paiements sans facture (ancien circuit)
          <InfoPopover label="Comment la facture rattrapée est-elle datée ?">
            Elle est datée du jour du rattrapage et prend le numéro suivant de la
            série de l’année (LF-CUS26-00001…), du plus ancien paiement au plus
            récent. Le PDF indique la vraie date du paiement : une facture n’est
            jamais antidatée. Seuls les paiements par carte soldés sont concernés :
            ni CESU ni avance immédiate pour l’instant, ni paiement remboursé.
          </InfoPopover>
        </h3>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={lancerComptage}
            disabled={compter.isPending}
            className="btn btn-outline btn-sm"
          >
            {compter.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RotateCw className="h-3.5 w-3.5" />
            )}
            Compter
          </button>
          {enAttente !== undefined && (
            <p className="text-sm text-ink-mid">
              <span className="font-display text-lg font-bold text-navy">{enAttente}</span>{" "}
              paiement{enAttente > 1 ? "s" : ""} par carte sans facture.
            </p>
          )}
          {!!enAttente && (
            <button onClick={() => setAEmettre(true)} className="btn btn-navy btn-sm">
              <Play className="h-3.5 w-3.5" /> Émettre {enAttente} facture
              {enAttente > 1 ? "s" : ""}
            </button>
          )}
        </div>

        {resultat && (
          <div className="rounded-xl bg-cream-soft px-4 py-3 text-sm text-ink-mid">
            <p>
              <span className="font-semibold text-navy tabular-nums">
                {resultat.issued.length} facture{resultat.issued.length > 1 ? "s" : ""}{" "}
                émise{resultat.issued.length > 1 ? "s" : ""}
              </span>
              {resultat.issued.length > 0 &&
                ` : ${resultat.issued[0].invoiceNumber}${
                  resultat.issued.length > 1
                    ? ` à ${resultat.issued[resultat.issued.length - 1].invoiceNumber}`
                    : ""
                }`}
              .
            </p>
            {resultat.failed.length > 0 && (
              <>
                <p className="mt-2 flex items-center gap-1.5 font-semibold text-navy">
                  <AlertTriangle className="h-4 w-4 text-terra" />
                  {resultat.failed.length} paiement
                  {resultat.failed.length > 1 ? "s" : ""} sans facture
                </p>
                <ul className="mt-1 space-y-0.5 text-xs">
                  {resultat.failed.map((f) => (
                    <li key={f.paymentId}>
                      <span className="font-mono">{f.paymentId}</span> —{" "}
                      {ECHEC_RATTRAPAGE[f.code] ?? f.code}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs">
                  Relancer n’émet que ce qui manque encore.
                </p>
              </>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={aEmettre}
        onClose={() => setAEmettre(false)}
        onConfirm={() =>
          emettre.mutate(false, {
            onSuccess: (r) => {
              setAEmettre(false);
              compter.reset();
              toast.success(
                `${r.issued.length} facture${r.issued.length > 1 ? "s" : ""} émise${r.issued.length > 1 ? "s" : ""}`,
                r.failed.length > 0
                  ? `${r.failed.length} paiement${r.failed.length > 1 ? "s" : ""} en échec : voir le détail.`
                  : undefined,
              );
            },
            onError: (e) => toast.error("Rattrapage impossible", adminErrorMessage(e)),
          })
        }
        pending={emettre.isPending}
        title={`Émettre ${enAttente ?? 0} facture${(enAttente ?? 0) > 1 ? "s" : ""} ?`}
        lead="Chaque paiement par carte sans facture en reçoit une, au nom de son batch cooker, du plus ancien au plus récent. Le client et le batch cooker la voient aussitôt sur la commande."
        detail="Une facture émise ne se retire plus. Elle est datée d'aujourd'hui et porte la vraie date du paiement."
        confirmLabel="Émettre les factures"
      />
    </div>
  );
}

/** Sans accents ni majuscules : « helene » retrouve « Hélène ». */
const plier = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();

/** Les séances réglées, ou attendues par l'URSSAF, qui n'ont pas encore leur facture. */
function FacturesDeSeance() {
  const manquantes = useMissingSessionInvoices();
  const [aDeposer, setADeposer] = useState<MissingSessionInvoice | null>(null);
  const [recherche, setRecherche] = useState("");

  const toutes = manquantes.data ?? [];
  const cherche = plier(recherche);
  // Ce que l'URSSAF attend d'abord, puis les séances les plus récentes (cahier du 23/12).
  const affichees = toutes
    .filter((m) => plier(`${m.reference} ${m.clientName} ${m.chefName}`).includes(cherche))
    .sort(
      (a, b) =>
        Number(b.urssafWaiting) - Number(a.urssafWaiting) || b.startsAt.localeCompare(a.startsAt),
    );

  return (
    <section>
      <h3 className="mb-3 flex items-center gap-1 font-display text-base font-bold text-navy">
        Séances sans facture
        <InfoPopover label="Quelles séances sont listées ?">
          Celles dont la prestation est réglée (carte, CESU) ou dont une demande
          d’avance immédiate attend, et qui n’ont pas encore de facture. Une demande
          d’avance immédiate ne part à l’URSSAF qu’une fois sa facture téléversée :
          celles-là passent en premier. Le montant est celui de la réservation, à
          comparer au PDF.
        </InfoPopover>
      </h3>
      <Corps
        query={manquantes}
        vide={{
          Icon: ScrollText,
          title: "Toutes les séances ont leur facture",
          text: "Les séances réglées sans facture apparaîtront ici.",
        }}
      >
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <SearchField
            value={recherche}
            onChange={setRecherche}
            placeholder="Client, batch cooker, référence…"
            label="Rechercher une séance sans facture"
            className="w-full sm:w-80"
          />
          <p className="text-[13px] text-ink-soft tabular-nums" aria-live="polite">
            {affichees.length} séance{affichees.length > 1 ? "s" : ""}
            {recherche.trim() ? ` sur ${toutes.length}` : ""}
          </p>
        </div>
        {affichees.length === 0 && (
          <p className="card p-5 text-sm text-ink-soft">
            Aucune séance ne correspond à « {recherche.trim()} ».
          </p>
        )}
        <ul className="space-y-3">
          {affichees.map((m) => (
              <li
                key={m.bookingId}
                className="card flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-navy tabular-nums">
                    {centimes(m.amountTtcCents)} TTC
                  </p>
                  <p className="text-sm text-ink-mid">
                    {m.clientName} → {m.chefName} ·{" "}
                    <Link
                      href={`/reservations/${m.bookingId}`}
                      className="font-mono text-xs hover:text-terra-ink"
                    >
                      {m.reference}
                    </Link>
                  </p>
                  <p className="text-xs text-ink-soft">
                    Séance du {dateCourte(m.startsAt)} ·{" "}
                    {m.methods.map((x) => PAYMENT_METHOD[x] ?? x).join(", ")}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {m.urssafWaiting && <Badge tone="warning">L’URSSAF attend</Badge>}
                  <button onClick={() => setADeposer(m)} className="btn btn-navy btn-sm">
                    <FileUp className="h-3 w-3" /> Envoyer la facture
                  </button>
                </div>
              </li>
            ))}
        </ul>
      </Corps>
      <SessionInvoiceDialog
        booking={
          aDeposer && {
            id: aDeposer.bookingId,
            reference: aDeposer.reference,
            startsAt: aDeposer.startsAt,
            amountTtcCents: aDeposer.amountTtcCents,
          }
        }
        onClose={() => setADeposer(null)}
      />
    </section>
  );
}
