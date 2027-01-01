/* Le service worker de la console : il affiche les notifications de l'équipe, rien
   d'autre. Aucun cache : la console se lit toujours en ligne. */

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let avis = {};
  try {
    avis = event.data?.json() ?? {};
  } catch {
    // Contenu illisible : le titre par défaut suffit.
  }
  event.waitUntil(
    self.registration.showNotification(avis.title || "Lab’s Food", {
      body: avis.body || "",
      icon: "/icone-app-192.png",
      badge: "/icone-notification.png",
      // Une nouvelle du même sujet remplace la précédente.
      tag: avis.tag,
      lang: "fr",
      data: { url: avis.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const cible = new URL(event.notification.data?.url || "/", self.location.origin);
  // Jamais hors de la console, quel que soit le contenu reçu.
  if (cible.origin !== self.location.origin) return;
  event.waitUntil(
    (async () => {
      const [ouverte] = await self.clients.matchAll({ type: "window" });
      if (!ouverte) return self.clients.openWindow(cible.href);
      try {
        await ouverte.focus();
        await ouverte.navigate(cible.href);
      } catch {
        // Une fenêtre que ce service worker ne contrôle pas ne se laisse pas conduire.
        await self.clients.openWindow(cible.href);
      }
    })(),
  );
});
