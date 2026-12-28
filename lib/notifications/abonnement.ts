/* L'abonnement de cet appareil auprès de son navigateur, sans l'API ni React. */

/** La clé de l'API, en octets : Safari n'accepte pas toujours la forme texte. */
function octets(cle: string): Uint8Array<ArrayBuffer> {
  const base64 = cle.replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
}

/** Un navigateur qui ne dit pas sa clé garde son abonnement. */
function memeCle(abo: PushSubscription, publicKey: string): boolean {
  const actuelle = abo.options?.applicationServerKey
  if (!actuelle) return true
  const lue = new Uint8Array(actuelle)
  const attendue = octets(publicKey)
  return lue.length === attendue.length && lue.every((o, i) => o === attendue[i])
}

export async function abonner(
  sw: ServiceWorkerRegistration,
  publicKey: string,
): Promise<PushSubscription> {
  // Un abonnement pris avec une ancienne clé bloquerait le nouveau.
  await (await sw.pushManager.getSubscription())?.unsubscribe()
  return sw.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: octets(publicKey),
  })
}

/**
 * L'abonnement en place, refait si l'API a changé de clés (fuite) : l'ancien ne reçoit
 * plus rien. `null` : pas d'abonnement, ou le navigateur a refusé de le refaire.
 */
export async function abonnementAJour(
  sw: ServiceWorkerRegistration,
  publicKey: string,
): Promise<PushSubscription | null> {
  const abo = await sw.pushManager.getSubscription()
  if (!abo || memeCle(abo, publicKey)) return abo
  try {
    return await abonner(sw, publicKey)
  } catch {
    return null
  }
}
