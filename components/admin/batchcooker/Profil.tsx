"use client";

import { MapPin } from "lucide-react";
import { countryLabel } from "@/lib/countries";
import { useChefApplication } from "@/lib/api/admin";
import type { AdminChefDetail } from "@/lib/api/chefs";
import ZonesEditor from "@/components/admin/ZonesEditor";
import { Bloc, Ligne } from "./Blocs";
import InfoPopover from "@/components/ui/InfoPopover";
import { SAP_STATUS_HINT, sapStatusLabel } from "@/lib/sap-status";
import { LEGAL_FORM_LABEL, WORK_STATUS_LABEL } from "./libelles";

/**
 * Le profil d'un batch cooker qui n'a jamais déposé de candidature : il n'y a
 * pas de dossier à lire, seulement ce que porte sa page.
 */
export function ProfilSansCandidature({ chef }: { chef: AdminChefDetail }) {
  return (
    <section className="card space-y-4 p-5">
      <p className="text-[13px] leading-relaxed text-ink-mid">
        Ce compte n&apos;a pas de candidature : il existait avant le parcours de
        candidature, ou a été créé à la main. Il n&apos;y a donc ni dossier ni
        pièces à consulter.
      </p>
      {chef.bio && (
        <div>
          <h3 className="font-display text-base font-bold text-navy">Présentation</h3>
          <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-ink">
            {chef.bio}
          </p>
        </div>
      )}
      <div>
        <h3 className="font-display text-base font-bold text-navy">
          Zones d&apos;intervention
        </h3>
        {chef.zones.length === 0 ? (
          <p className="mt-1 text-sm text-ink-soft">
            Aucune zone déclarée. Rayon d&apos;intervention : {chef.serviceRadiusKm} km
            {chef.city ? ` autour de ${chef.city}` : ""}.
          </p>
        ) : (
          <ul className="mt-1 space-y-1 text-sm text-ink">
            {chef.zones.map((zone) => (
              <li key={zone.regionCode}>
                <strong>{zone.regionLabel}</strong>
                {zone.scope === "cities" && zone.cities.length > 0
                  ? ` : ${zone.cities.map((c) => c.name).join(", ")}`
                  : " : toute la région"}
              </li>
            ))}
          </ul>
        )}

        <ZonesEditor
          chefProfileId={chef.id}
          zones={chef.zones}
          verifie={chef.isVerified}
        />
      </div>
    </section>
  );
}

/* ── Profil ────────────────────────────────────────────────────────────────── */

export function Profil({
  app,
  chef,
}: {
  app: NonNullable<ReturnType<typeof useChefApplication>["data"]>;
  chef: AdminChefDetail;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Bloc titre="Identité">
        <Ligne label="Prénom" valeur={app.identity?.firstName} />
        <Ligne label="Nom" valeur={app.identity?.lastName} />
        <Ligne label="Email" valeur={app.identity?.email} mono />
        <Ligne label="Téléphone" valeur={app.identity?.phone} mono />
      </Bloc>

      <Bloc titre="Adresse">
        <Ligne label="Rue" valeur={app.address?.street} />
        <Ligne label="Complément" valeur={app.address?.line2 ?? undefined} />
        <Ligne
          label="Ville"
          valeur={[app.address?.postcode, app.address?.city].filter(Boolean).join(" ")}
        />
        <Ligne label="Pays" valeur={countryLabel(app.address?.country)} />
      </Bloc>

      <Bloc titre="Activité">
        <Ligne
          label="Statut"
          valeur={
            app.company?.legalForm
              ? (LEGAL_FORM_LABEL[app.company.legalForm] ?? app.company.legalForm)
              : undefined
          }
        />
        <Ligne label="SIRET" valeur={app.company?.siret ?? undefined} mono />
        <Ligne
          label={
            <span className="inline-flex items-center gap-1">
              Statut SAP
              <InfoPopover label="Qu’est-ce que le statut SAP ?">{SAP_STATUS_HINT}</InfoPopover>
            </span>
          }
          valeur={sapStatusLabel(app.company?.sap)}
        />
        <Ligne
          label="N° de déclaration"
          valeur={app.company?.sap?.declarationNumber ?? undefined}
          mono
        />
        <Ligne
          label="Autorisation de travail"
          valeur={
            app.workAuthorization?.status
              ? (WORK_STATUS_LABEL[app.workAuthorization.status] ??
                app.workAuthorization.status)
              : undefined
          }
        />
      </Bloc>

      <Bloc titre="Zones d'intervention">
        {/* La fiche donne les zones en vigueur, rangées par ordre alphabétique :
            celles de la candidature, puis celles que le batch cooker ou l'équipe a réglées. */}
        {chef.zones.length === 0 ? (
          <p className="text-sm text-ink-soft">Aucune zone renseignée.</p>
        ) : (
          <ul className="space-y-2.5">
            {chef.zones.map((z) => (
              <li key={z.regionCode} className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terra" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-navy">
                    {z.regionLabel}
                  </span>
                  <span className="block text-[13px] leading-relaxed text-ink-mid tabular-nums">
                    {z.scope === "cities" && z.cities.length > 0
                      ? z.cities.map((v) => v.name).join(", ")
                      : "Toute la région"}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
        <ZonesEditor chefProfileId={chef.id} zones={chef.zones} verifie={chef.isVerified} />
      </Bloc>
    </div>
  );
}
