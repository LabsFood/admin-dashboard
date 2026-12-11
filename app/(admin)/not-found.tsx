import Link from "next/link";

/** Page introuvable, dans le cadre de la console : le menu de gauche reste là. */
export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center px-2 lg:px-6">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-terra-ink">
          Erreur 404
        </p>
        <h1 className="mb-2.5 mt-2 font-display text-3xl font-bold text-navy">
          Cette page n&apos;existe pas.
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-ink-mid">
          L&apos;adresse est peut-être ancienne, ou l&apos;élément a été supprimé. Le menu de
          gauche mène à toutes les sections.
        </p>
        <Link href="/" className="btn btn-primary mt-5">
          Vue d&apos;ensemble
        </Link>
      </div>
    </div>
  );
}
