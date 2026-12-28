"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  ChefHat,
  Loader2,
  Mail,
  User,
  type LucideIcon,
} from "lucide-react";
import ChefApplicationForm from "@/components/admin/ChefApplicationForm";
import Drawer from "@/components/ui/Drawer";
import { cn } from "@/lib/utils";
import {
  usePreRegisterClient,
  useSendClientSignInLink,
  type ClientInvitation,
} from "@/lib/api/admin";
import { adminErrorMessage } from "@/lib/api/errors";

/* ─────────────────────────────────────────────────────────────────────────────
   « Nouvel utilisateur » (MajorD 22/12) : une préinscription, l'étape d'avant le
   lien de connexion reçu par email. La personne finit elle-même son parcours,
   celui de son rôle. Pas d'admin ici : il se crée en base.
   ───────────────────────────────────────────────────────────────────────────── */

type Qui = "client" | "chef";

const CHOIX: { id: Qui; label: string; Icon: LucideIcon }[] = [
  { id: "client", label: "Client", Icon: User },
  { id: "chef", label: "Batch cooker", Icon: ChefHat },
];

export default function NewUserDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Drawer open={open} onClose={onClose} eyebrow="Préinscription" title="Nouvel utilisateur">
      <UserForm onCancel={onClose} />
    </Drawer>
  );
}

function UserForm({ onCancel }: { onCancel: () => void }) {
  const [qui, setQui] = useState<Qui>("client");
  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">
          Qui inscrivez-vous ?
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {CHOIX.map(({ id, label, Icon }) => (
            <label
              key={id}
              className={cn(
                "flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-terra",
                qui === id
                  ? "border-navy bg-navy text-white"
                  : "border-[rgba(0,35,75,0.15)] bg-paper text-ink-mid hover:text-navy",
              )}
            >
              <input
                type="radio"
                name="qui"
                checked={qui === id}
                onChange={() => setQui(id)}
                className="sr-only"
              />
              <Icon className="h-4 w-4" aria-hidden /> {label}
            </label>
          ))}
        </div>
      </fieldset>
      {qui === "client" ? (
        <ClientForm onCancel={onCancel} />
      ) : (
        <ChefApplicationForm onCancel={onCancel} />
      )}
    </div>
  );
}

function ClientForm({ onCancel }: { onCancel: () => void }) {
  const inscrire = usePreRegisterClient();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");

  if (inscrire.data) {
    return (
      <Inscrit
        invitation={inscrire.data}
        onAutre={() => {
          setFirstName("");
          setLastName("");
          setEmail("");
          inscrire.reset();
        }}
        onClose={onCancel}
      />
    );
  }

  const complet = !!firstName.trim() && !!lastName.trim() && !!email.trim();

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!complet) return;
        inscrire.mutate({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
        });
      }}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Prénom">
          <input
            required
            maxLength={80}
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Marie"
            autoComplete="off"
            className="input-base"
          />
        </Field>
        <Field label="Nom">
          <input
            required
            maxLength={80}
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Dupont"
            autoComplete="off"
            className="input-base"
          />
        </Field>
      </div>
      <Field label="Adresse email">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="marie@exemple.fr"
          autoComplete="off"
          className="input-base"
        />
      </Field>
      <p className="flex gap-2 text-xs leading-relaxed text-ink-mid">
        <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-soft" aria-hidden />
        La personne reçoit un lien de connexion par email, puis complète elle-même son profil,
        son adresse et ses allergies.
      </p>
      {inscrire.isError && <Erreur>{adminErrorMessage(inscrire.error)}</Erreur>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={inscrire.isPending || !complet}
          className="btn btn-primary min-h-10 flex-1 disabled:opacity-60"
        >
          {inscrire.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {inscrire.isPending ? "Envoi…" : "Envoyer le lien de connexion"}
        </button>
        <button type="button" onClick={onCancel} className="btn btn-ghost min-h-10">
          Annuler
        </button>
      </div>
    </form>
  );
}

/** Le compte existe ; l'email est parti, ou se renvoie d'ici. */
function Inscrit({
  invitation,
  onAutre,
  onClose,
}: {
  invitation: ClientInvitation;
  onAutre: () => void;
  onClose: () => void;
}) {
  const renvoyer = useSendClientSignInLink();
  const { sentTo, delivered, userId } = renvoyer.data ?? invitation;

  return (
    <div className="space-y-4">
      <div role="status">
        {delivered ? (
          <div className="flex items-start gap-2.5 rounded-2xl border border-success/30 bg-success-soft/60 px-4 py-3">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
            <p className="min-w-0 text-xs leading-relaxed text-ink-mid [overflow-wrap:anywhere]">
              <span className="block font-semibold text-navy">Lien envoyé à {sentTo}</span>
              Il est valable 7 jours et ne sert qu’une fois.
            </p>
          </div>
        ) : (
          <Erreur>
            Le compte est créé, mais l’email n’est pas parti à {sentTo}. Renvoyez le lien.
          </Erreur>
        )}
      </div>
      {renvoyer.isError && <Erreur>{adminErrorMessage(renvoyer.error)}</Erreur>}
      <div className="flex gap-2">
        {delivered ? (
          <button
            type="button"
            onClick={onAutre}
            className="btn btn-outline min-h-10 flex-1"
          >
            Inscrire une autre personne
          </button>
        ) : (
          <button
            type="button"
            onClick={() => renvoyer.mutate(userId)}
            disabled={renvoyer.isPending}
            className="btn btn-primary min-h-10 flex-1 disabled:opacity-60"
          >
            {renvoyer.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            Renvoyer le lien
          </button>
        )}
        <button type="button" onClick={onClose} className="btn btn-ghost min-h-10">
          Fermer
        </button>
      </div>
    </div>
  );
}

function Erreur({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-2xl border border-danger/30 bg-danger-soft px-4 py-3"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden />
      <p className="min-w-0 text-xs leading-relaxed text-danger [overflow-wrap:anywhere]">
        {children}
      </p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
        {label}
        <span className="text-terra-ink"> *</span>
      </span>
      {children}
    </label>
  );
}
