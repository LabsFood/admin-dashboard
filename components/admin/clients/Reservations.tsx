"use client";

import { useState } from "react";
import type { BadgeTone } from "@/components/ui/Badge";
import { bookingLabel, useBookings, type Booking } from "@/lib/api/bookings";
import { Carte, CarteEnAttente, Ligne, Lignes, PAR_PAGE, Pages, Vide } from "./Carte";

const TITRE = "Réservations";

/** Les réservations du client, les plus récentes d'abord, cinq par page. */
export default function Reservations({ userId }: { userId: string }) {
  const [page, setPage] = useState(1);
  const liste = useBookings({ clientId: userId, page, limit: PAR_PAGE });
  // Le total reste connu pendant qu'une page se charge : la pagination ne saute pas.
  const [connu, setConnu] = useState(0);
  const total = liste.data ? (liste.data.meta?.total ?? liste.data.data.length) : connu;
  if (total !== connu) setConnu(total);

  if (liste.isPending) {
    return <CarteEnAttente titre={TITRE} lignes={page > 1 ? PAR_PAGE : 3} />;
  }
  if (liste.isLoadingError) {
    return (
      <Carte titre={TITRE}>
        <Vide>Les réservations n’ont pas pu être chargées. Réessayez dans un instant.</Vide>
        <button
          type="button"
          onClick={() => liste.refetch()}
          className="btn btn-outline mt-3 min-h-10"
        >
          Réessayer
        </button>
      </Carte>
    );
  }
  return (
    <Carte titre={TITRE} total={total}>
      {total === 0 ? (
        <Vide>Aucune réservation pour l’instant.</Vide>
      ) : (
        <Lignes>
          {liste.data.data.map((b) => (
            <Ligne
              key={b.id}
              href={`/reservations/${b.id}`}
              date={b.startsAt}
              titre={b.serviceOffer?.name ?? "Prestation"}
              detail={[
                b.chef?.displayName,
                b.timeSlot,
                b.persons ? `${b.persons} personne${b.persons > 1 ? "s" : ""}` : null,
              ]
                .filter(Boolean)
                .join(" · ")}
              badge={{ label: bookingLabel(b), tone: tonReservation(b) }}
            />
          ))}
        </Lignes>
      )}
      <Pages page={page} total={total} nom="réservations" onPage={setPage} />
    </Carte>
  );
}

function tonReservation(b: Booking): BadgeTone {
  if (b.status === "completed" || b.status === "delivered") return "success";
  if (b.status === "cancelled") return "neutral";
  if (b.status === "disputed") return "danger";
  return b.status === "pending" ? "warning" : "info";
}
