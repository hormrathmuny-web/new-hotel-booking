import ReservationForm from "./reservation-form";
import { getRestaurantCatalog } from "@/services/restaurant-service";

export const metadata = {
  title: "Restaurant reservations",
  description: "Reserve a table for a meal, celebration, or gathering.",
};

export const dynamic = "force-dynamic";

export default async function RestaurantPage() {
  const catalog = await getRestaurantCatalog().catch(() => null);

  return (
    <ReservationForm
      catalog={{
        timeSlots: catalog?.timeSlots || [],
        occasions: catalog?.occasions || [],
        seatings: catalog?.seatings || [],
        packages: catalog?.packages || [],
        partyLimit: catalog?.partyLimit ?? 1,
      }}
      loadError={!catalog}
    />
  );
}
