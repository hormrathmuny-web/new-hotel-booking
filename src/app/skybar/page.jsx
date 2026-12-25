import SkybarReservationForm from "./reservation-form";
import { getSkybarCatalog } from "@/services/skybar-service";

export const metadata = {
  title: "Skybar Reservations",
  description: "Reserve a table or private area at the rooftop skybar.",
};

export const dynamic = "force-dynamic";

export default async function SkybarPage() {
  const catalog = await getSkybarCatalog().catch(() => null);

  return (
    <SkybarReservationForm
      catalog={{
        areas: catalog?.areas || [],
        occasions: catalog?.occasions || [],
        seating: catalog?.seating || [],
        openingTime: catalog?.openingTime || "16:00",
        closingTime: catalog?.closingTime || "23:00",
      }}
      loadError={!catalog}
    />
  );
}
