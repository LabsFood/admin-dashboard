# syntax=docker/dockerfile:1.7
FROM node:24.24.0-alpine3.24 AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24.24.0-alpine3.24 AS builder
WORKDIR /app

# Variables consommées AU BUILD :
#  - NEXT_PUBLIC_API_URL est inlinée dans le bundle client par Next (le .env
#    n'est pas copié dans l'image, cf. .dockerignore) ;
#  - API_PROXY_TARGET est figée dans le routes-manifest par le rewrite.
# Les deux ont un défaut sain, ces ARG ne servent qu'à surcharger.
ARG NEXT_PUBLIC_API_URL
ARG API_PROXY_TARGET
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL} \
    API_PROXY_TARGET=${API_PROXY_TARGET:-https://lf-api.labsfood.fr}

# Sentry (vide = éteint). SENTRY_AUTH_TOKEN ne sert qu'à envoyer les source maps
# pendant ce build : il reste dans cette étape, l'image finale ne le contient pas.
# Railway fournit RAILWAY_GIT_COMMIT_SHA, qui nomme la release.
ARG NEXT_PUBLIC_SENTRY_DSN
ARG NEXT_PUBLIC_ENVIRONMENT=production
ARG SENTRY_ORG
ARG SENTRY_AUTH_TOKEN
ARG RAILWAY_GIT_COMMIT_SHA
ENV NEXT_PUBLIC_SENTRY_DSN=${NEXT_PUBLIC_SENTRY_DSN} \
    NEXT_PUBLIC_ENVIRONMENT=${NEXT_PUBLIC_ENVIRONMENT}

# PostHog (vide = éteint). Next fige le jeton et l'hôte au build : sans ces ARG,
# Railway ne les passe pas et PostHog reste éteint même avec les variables posées.
ARG NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN
ARG NEXT_PUBLIC_POSTHOG_HOST
ENV NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=${NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN} \
    NEXT_PUBLIC_POSTHOG_HOST=${NEXT_PUBLIC_POSTHOG_HOST}

# Clerk. Les pages de la console sont rendues au build (statiques) : sans la clé
# publique à ce moment-là, leur HTML ne contient ni la clé ni le script de Clerk,
# et une page ouverte directement (pas depuis /login) reste sur « chargement »
# jusqu'à « La console met trop de temps à répondre ».
ARG NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_CLERK_SIGN_IN_URL
ARG NEXT_PUBLIC_CLERK_SIGN_UP_URL
ARG NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL
ENV NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=${NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY} \
    NEXT_PUBLIC_CLERK_SIGN_IN_URL=${NEXT_PUBLIC_CLERK_SIGN_IN_URL} \
    NEXT_PUBLIC_CLERK_SIGN_UP_URL=${NEXT_PUBLIC_CLERK_SIGN_UP_URL} \
    NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=${NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL}

# Clé fixe des Server Actions. Sans elle, Next en tire une au hasard à chaque build,
# les identifiants d'actions changent à chaque déploiement, et un onglet ouvert avant
# reste bloqué à la connexion : l'action de Clerk est refusée (ADMIN-DASHBOARD-1).
# Vide = comportement d'avant (clé aléatoire).
ARG NEXT_SERVER_ACTIONS_ENCRYPTION_KEY
ENV NEXT_SERVER_ACTIONS_ENCRYPTION_KEY=${NEXT_SERVER_ACTIONS_ENCRYPTION_KEY}

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:24.24.0-alpine3.24 AS runtime
WORKDIR /app

RUN apk update && apk upgrade --no-cache

# Racines eMudhra (emSign) retirées (compromission de l'AC, 31/10/2026). Le serveur
# filtre déjà le magasin de Node au démarrage (instrumentation.ts) ; ceci les retire
# aussi du bundle système.
RUN node <<'EOF'
const fs = require('fs');
const { X509Certificate } = require('crypto');
const file = '/etc/ssl/certs/ca-certificates.crt';
if (fs.existsSync(file)) {
  const pems = fs.readFileSync(file, 'utf8').match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g) ?? [];
  const kept = pems.filter((pem) => !/eMudhra|emSign/i.test(new X509Certificate(pem).subject));
  fs.writeFileSync(file, kept.join('\n') + '\n');
  console.log(`${file}: ${pems.length - kept.length} emSign roots removed`);
}
EOF

ENV NODE_ENV=production \
    PORT=3000

RUN addgroup -S nodeapp && adduser -S nodeapp -G nodeapp

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nodeapp:nodeapp /app/.next/standalone ./
COPY --from=builder --chown=nodeapp:nodeapp /app/.next/static ./.next/static

USER nodeapp

EXPOSE 3000

CMD ["node", "server.js"]
