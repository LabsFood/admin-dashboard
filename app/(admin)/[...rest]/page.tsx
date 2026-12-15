import { notFound } from "next/navigation";

/**
 * Toute adresse inconnue de la console passe ici, pour que sa page 404 s'affiche
 * dans le cadre habituel (menu compris) plutôt que sur une page nue. Les routes
 * existantes et les réécritures (`/lf-api`, `/ingest`, `/monitoring`) passent avant.
 */
export default function Inconnue() {
  notFound();
}
