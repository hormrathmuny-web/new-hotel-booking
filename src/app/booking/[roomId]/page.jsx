import BookingForm from "./booking-form";

function queryValue(value) {
  return Array.isArray(value) ? value[0] || "" : value || "";
}

export default async function RoomBookingPage({ params, searchParams }) {
  const [{ roomId }, query] = await Promise.all([params, searchParams]);
  return (
    <BookingForm
      roomId={roomId}
      initialValues={{
        checkIn: queryValue(query.checkIn),
        checkOut: queryValue(query.checkOut),
        adults: queryValue(query.adults),
        children: queryValue(query.children),
      }}
    />
  );
}
