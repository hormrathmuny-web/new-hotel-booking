import HallBookingForm from "./hall-booking-form";
import { getHallCatalog } from "@/services/hall-service";

export const metadata = {
  title: "Events & Hall Booking",
  description: "Plan a wedding, conference or gathering. Request a tailored hall quotation.",
};

export const dynamic = "force-dynamic";

export default async function HallsPage() {
  const catalog = await getHallCatalog().catch(() => null);

  return (
    <HallBookingForm
      catalog={{
        venues: catalog?.venues || [],
        equipment: catalog?.equipment || [],
        catering: catalog?.catering || [],
        packages: catalog?.packages || [],
        eventTypes: catalog?.eventTypes || [],
        seating: catalog?.seating || [],
        depositPercent: catalog?.depositPercent ?? 0,
      }}
      loadError={!catalog}
    />
  );
}
