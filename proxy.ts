import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server'

// Toute la console est privée : on n'autorise sans compte que la page de
// connexion (et ses sous-routes Clerk : vérification, mot de passe oublié…).
const isPublicRoute = createRouteMatcher(['/login(.*)'])

const garde = clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) return

  // 1) Exige une session (redirige les visiteurs anonymes vers /login).
  await auth.protect()

  // 2) Garde par rôle : seuls les comptes marqués `role: "admin"` dans leurs
  //    public_metadata accèdent à la console. Nécessite d'exposer `metadata`
  //    dans le token de session Clerk (Dashboard → Sessions → Customize) :
  //    { "metadata": "{{user.public_metadata}}" }. Tant que ce n'est pas fait,
  //    la garde côté layout (app/(admin)/layout.tsx) prend le relais.
  const { sessionClaims } = await auth()
  const role = (sessionClaims?.metadata as { role?: string } | undefined)?.role
  if (role && role !== 'admin') {
    const url = new URL('/login', req.url)
    url.searchParams.set('error', 'forbidden')
    return NextResponse.redirect(url)
  }
})

/*
 * Relais PostHog (UE), same-origin pour que les bloqueurs de pub laissent passer.
 * Fait ici et pas dans les `rewrites` de next.config : un rewrite transmet tous les
 * en-têtes du navigateur, donc aussi le cookie de session Clerk.
 * Tout passe par eu.i.posthog.com : eu-assets est derrière Cloudflare (erreur 1000
 * depuis un site Cloudflare).
 */
const POSTHOG = 'https://eu.i.posthog.com'

function relaisPostHog(req: NextRequest) {
  const headers = new Headers(req.headers)
  headers.delete('cookie')
  headers.delete('authorization')
  const { pathname, search } = new URL(req.url)
  return NextResponse.rewrite(POSTHOG + pathname.slice('/ingest'.length) + search, {
    request: { headers },
  })
}

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  if (req.nextUrl.pathname.startsWith('/ingest/')) return relaisPostHog(req)
  return garde(req, event)
}

export const config = {
  matcher: [
    // Ignore les fichiers statiques et les internals Next, sauf s'ils sont
    // présents dans les search params.
    // Sans `monitoring` ni `ingest` : les relais Sentry et PostHog servent aussi la page
    // de connexion, sans session, et Clerk les renverrait vers /login. `ingest` a sa
    // propre ligne plus bas : il passe par relaisPostHog, jamais par Clerk.
    '/((?!_next|monitoring|ingest|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
    '/ingest/:path*',
  ],
}
