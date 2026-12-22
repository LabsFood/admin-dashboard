import { Layers2 } from "lucide-react";

/** « Atelier » → « Palier Atelier » ; un nom qui le dit déjà reste tel quel. */
export const nomPalier = (label: string) =>
  /^palier\b/i.test(label) ? label : `Palier ${label}`;

/** Le palier d'un batch cooker, à côté de son nom et sur sa carte du réseau. */
export default function PalierChip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-cream-soft px-2.5 py-1 font-sans text-xs font-semibold text-navy">
      <Layers2 className="h-3 w-3 shrink-0 text-terra-deep" aria-hidden />
      {nomPalier(label)}
    </span>
  );
}
