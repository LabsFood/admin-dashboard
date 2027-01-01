import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

// Cible du proxy API (côté serveur). Le navigateur appelle same-origin via
// /lf-api/* → Next relaie vers l'API officielle, ce qui évite les erreurs CORS.
// Surchargée par API_PROXY_TARGET si besoin (ex. API locale).
const API_PROXY_TARGET =
  process.env.API_PROXY_TARGET ?? "https://lf-api.labsfood.fr";

// Sur toutes les réponses. Pas de CSP sur les scripts : Clerk et PostHog en chargent
// d'autres domaines, il faudrait d'abord la passer en « report-only ».
const SECURITY_HEADERS = [
  // La console ne s'affiche dans le cadre d'aucun site (détournement de clic).
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Ce domaine seulement : les autres sous-domaines de labsfood.fr n'en dépendent pas.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Les chemins de l'API PostHog finissent par « / » : pas de redirection.
  skipTrailingSlashRedirect: true,
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      // Ni le navigateur ni Cloudflare ne gardent le service worker.
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
  /*
   * « Équipe & chefs » a été retirée : les batch cookers ont leur propre
   * section, les comptes et les rôles vivent dans Utilisateurs, et les zones
   * d'intervention sur la fiche de chaque batch cooker. Les liens déjà
   * partagés continuent d'arriver quelque part.
   */
  async redirects() {
    return [
      { source: "/equipe", destination: "/batchcookers", permanent: false },
      { source: "/equipe/:id", destination: "/batchcookers", permanent: false },
    ];
  },

  async rewrites() {
    return [
      // Le relais PostHog (/ingest) est dans proxy.ts, qui en retire les cookies.
      {
        source: "/lf-api/:path*",
        destination: `${API_PROXY_TARGET}/:path*`,
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT ?? "admin-dashboard",
  // Sans jeton, le build passe : seul l'envoi des source maps est sauté.
  authToken: process.env.SENTRY_AUTH_TOKEN,
  // `.git` n'est pas dans le contexte Docker : Railway fournit le commit.
  release: { name: process.env.RAILWAY_GIT_COMMIT_SHA },
  // Les événements passent par la console : les bloqueurs ne les coupent pas.
  // Exclu du matcher de proxy.ts, sinon Clerk le renverrait vers /login.
  tunnelRoute: "/monitoring",
  widenClientFileUpload: true,
  silent: !process.env.CI,
});
