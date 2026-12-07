import ReservationForm from "./reservation-form";

export const metadata = {
  title: "Restaurant reservations | StayEasy",
  description: "Reserve a table for a meal, celebration, or gathering at StayEasy.",
};

export default function RestaurantPage() {
  return <ReservationForm />;
}
