import type { BadgeTone } from "@/components/ui/Badge";
import type { Role } from "@/lib/api/types";
import type { ContactStatus } from "@/lib/api/contact";

/* Correspondance statut → couleur de badge, centralisée. */

export const contactTone: Record<ContactStatus, BadgeTone> = {
  new: "warning",
  read: "info",
  replied: "success",
  archived: "neutral",
};

/* Rôle applicatif (`users.role`) — RBAC côté API. */

export const roleTone: Record<Role, BadgeTone> = {
  admin: "terra",
  chef: "navy",
  client: "teal",
};

export const roleLabel: Record<Role, string> = {
  admin: "Admin",
  chef: "Batch cooker",
  client: "Client",
};
