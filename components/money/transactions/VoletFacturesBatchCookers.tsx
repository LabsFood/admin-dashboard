"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { ExternalLink, FileUp, RefreshCw } from "lucide-react";
import { DataTable, TablePagination } from "@/components/ui/DataTable";
import FilterSelect from "@/components/ui/FilterSelect";
import InfoPopover from "@/components/ui/InfoPopover";
import { useToast } from "@/components/ui/Toaster";
import { Avatar } from "@/components/uistacks/avatar";
import { Badge } from "@/components/uistacks/badge";
import { Button } from "@/components/uistacks/button";
import { IconButton } from "@/components/uistacks/icon-button";
import { SearchInput } from "@/components/uistacks/search-input";
import { Tabs } from "@/components/uistacks/tabs";
import { adminErrorMessage } from "@/lib/api/errors";
import {
  useOpenSubscriptionInvoice,
  useSubscriptionInvoices,
  type SubscriptionInvoiceItem,
} from "@/lib/api/subscription-invoices";
import { Montant } from "./Montant";
import { SubscriptionInvoiceDialog } from "./SubscriptionInvoiceDialog";
import { dateMoyenne, nomDuMois } from "./outils";

type Etat = "toutes" | "manquantes" | "deposees";

const AUCUNE: SubscriptionInvoiceItem[] = [];
const sansAccent = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const s = (n: number) => (n > 1 ? "s" : "");

/** Les factures d'abonnement d'un mois : celles à téléverser, celles qui y sont. */
export function VoletFacturesBatchCookers() {
  const toast = useToast();
  const [demande, setDemande] = useState<string>();
  const [etat, setEtat] = useState<Etat>("toutes");
  const [recherche, setRecherche] = useState("");
  const [aDeposer, setADeposer] = useState<SubscriptionInvoiceItem | null>(null);
  const { data, isPending, isLoadingError, error, refetch } = useSubscriptionInvoices(demande);
  const { mutate: ouvrir, isPending: ouverture, variables: ouverte } = useOpenSubscriptionInvoice();

  const items = data?.items ?? AUCUNE;
  const manquantes = items.filter((i) => !i.invoice).length;
  const mois = data?.month;
  const televerse = data?.invoicingMode !== "generated";

  const lignes = useMemo(() => {
    const cherche = sansAccent(recherche.trim());
    // Ce qui reste à faire d'abord ; dans chaque groupe, l'ordre des paiements.
    return items
      .filter(
        (i) =>
          (etat === "toutes" || (etat === "manquantes") === !i.invoice) &&
          sansAccent(i.chefName).includes(cherche),
      )
      .sort((a, b) => Number(!!a.invoice) - Number(!!b.invoice));
  }, [items, etat, recherche]);

  const colonnes = useMemo<ColumnDef<SubscriptionInvoiceItem>[]>(
    () => [
      {
        header: "Batch cooker",
        cell: ({ row: { original: i } }) => (
          <Link
            href={`/batchcookers/${i.chefProfileId}`}
            className="flex items-center gap-2.5 font-semibold text-navy hover:text-terra-ink"
          >
            <Avatar name={i.chefName} tone="chef" size="sm" />
            {i.chefName}
          </Link>
        ),
      },
      {
        header: "Abonnement",
        cell: ({ row: { original: i } }) => (
          <>
            <span className="block text-navy">{i.tierLabel}</span>
            <span className="block whitespace-nowrap text-xs text-ink-soft">
              {i.plan === "committed" ? "Engagé 12 mois" : "Sans engagement"}
            </span>
          </>
        ),
      },
      {
        header: "Payé le",
        cell: ({ row }) => (
          <span className="whitespace-nowrap">{dateMoyenne(row.original.paidAt)}</span>
        ),
      },
      {
        id: "montant",
        header: () => <span className="block text-right">Montant</span>,
        cell: ({ row }) => <Montant item={row.original} />,
      },
      {
        header: "Facture",
        cell: ({ row: { original: i } }) => (
          <>
            <Badge
              tone={i.invoice ? "success" : "warning"}
              variant="status"
              dot
              className="whitespace-nowrap !normal-case !tracking-normal"
            >
              {i.invoice ? (i.invoice.uploaded ? "Téléversée" : "Émise") : "À téléverser"}
            </Badge>
            {i.invoice && (
              <span className="mt-0.5 block whitespace-nowrap font-mono text-xs text-ink-soft">
                {i.invoice.invoiceNumber}
              </span>
            )}
          </>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row: { original: i } }) => (
          <span className="flex justify-end gap-1.5">
            {i.invoice && (
              <Button
                variant="outline"
                size="sm"
                leadingIcon={<ExternalLink />}
                loading={ouverture && ouverte === i.id}
                onClick={() =>
                  ouvrir(i.id, {
                    onError: (e) =>
                      toast.error("Ouverture impossible", adminErrorMessage(e)),
                  })
                }
              >
                Ouvrir
              </Button>
            )}
            {i.invoice?.uploaded && televerse && (
              <IconButton
                aria-label={`Remplacer la facture de ${i.chefName}`}
                variant="outline"
                size="sm"
                onClick={() => setADeposer(i)}
              >
                <RefreshCw />
              </IconButton>
            )}
            {!i.invoice && televerse && (
              <Button
                variant="outline"
                size="sm"
                leadingIcon={<FileUp />}
                onClick={() => setADeposer(i)}
              >
                Téléverser
              </Button>
            )}
          </span>
        ),
      },
    ],
    [ouvrir, ouverture, ouverte, televerse, toast],
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: lignes,
    columns: colonnes,
    getRowId: (i) => i.id,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 5 } },
  });

  return (
    <section className="relative overflow-hidden rounded-lg bg-paper shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 pb-4">
        <div>
          <h2 className="flex items-center gap-1 font-display text-lg font-bold text-navy">
            Factures batch cookers
            <InfoPopover label="À quoi servent ces factures ?">
              Chaque mois d’abonnement payé a sa facture : le batch cooker la trouve dans
              son espace, à côté de son relevé.
            </InfoPopover>
          </h2>
          {mois && items.length > 0 && (
            <p className="mt-0.5 text-sm text-ink-mid">
              {manquantes > 0
                ? `${manquantes} facture${s(manquantes)} à téléverser sur ${items.length} abonnement${s(items.length)} payé${s(items.length)}`
                : `Toutes les factures sont là : ${items.length} abonnement${s(items.length)} payé${s(items.length)}`}{" "}
              en {nomDuMois(mois).split(" ")[0]}.
            </p>
          )}
        </div>
        {data && data.months.length > 0 && (
          <FilterSelect
            label="Mois"
            className="sm:w-56"
            value={data.month}
            onChange={setDemande}
            options={data.months.map((m) => {
              const nom = nomDuMois(m.month);
              return {
                id: m.month,
                label: nom.charAt(0).toUpperCase() + nom.slice(1),
                count: m.missing || undefined,
              };
            })}
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 px-5 pb-4">
        <Tabs
          variant="pill"
          size="sm"
          className="[&_[role=tab]]:h-8 [&_[role=tab]]:px-3"
          label="État des factures"
          value={etat}
          onValueChange={(v) => setEtat(v as Etat)}
          items={[
            { value: "toutes", label: "Toutes", count: items.length },
            { value: "manquantes", label: "À téléverser", count: manquantes },
            {
              value: "deposees",
              label: televerse ? "Téléversées" : "Émises",
              count: items.length - manquantes,
            },
          ]}
        />
        <div className="w-full sm:w-64">
          <SearchInput
            size="lg"
            shortcut={false}
            value={recherche}
            onValueChange={setRecherche}
            placeholder="Chercher un batch cooker"
            aria-label="Chercher un batch cooker"
          />
        </div>
      </div>

      <div className="[&_td:first-child]:!pl-5 [&_td:last-child]:!pr-5 [&_th:first-child]:!pl-5 [&_th:last-child]:!pr-5">
        <DataTable
          table={table}
          loading={isPending}
          rowCount={4}
          error={
            isLoadingError
              ? { message: adminErrorMessage(error), onRetry: () => void refetch() }
              : undefined
          }
          emptyLabel={
            items.length === 0
              ? "Aucun abonnement payé pour l’instant."
              : "Aucune facture ne correspond."
          }
        />
      </div>
      <TablePagination table={table} />

      {aDeposer && mois && (
        <SubscriptionInvoiceDialog
          item={aDeposer}
          mois={mois}
          onClose={() => setADeposer(null)}
        />
      )}
    </section>
  );
}
