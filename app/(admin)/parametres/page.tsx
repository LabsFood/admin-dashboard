"use client";

import { UserCircle2 } from "lucide-react";
import { Field, Section } from "@/components/admin/parametres/Formulaire";
import { Notifications } from "@/components/admin/parametres/Notifications";
import { useAuth } from "@/lib/auth";

/** Le compte connecté. Les réglages du site sont sur `/reglages`. */
export default function ParametresPage() {
  const { user } = useAuth();
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
      <Section title="Mon compte" Icon={UserCircle2}>
        <Field label="Nom complet">
          <p className="text-sm font-semibold text-navy">{user?.name ?? "—"}</p>
        </Field>
        <Field label="Email">
          <p className="text-sm font-semibold text-navy">{user?.email || "—"}</p>
        </Field>
        <Field label="Rôle">
          <p className="text-sm font-semibold text-navy">
            {user?.role === "admin" ? "Administrateur" : (user?.role ?? "—")}
          </p>
        </Field>
      </Section>
      <Notifications />
    </div>
  );
}
