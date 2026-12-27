import { apiRequest } from "@/lib/api";

export function getRooms({ checkIn, checkOut } = {}) {
  const query = new URLSearchParams();
  if (checkIn) query.set("checkIn", checkIn);
  if (checkOut) query.set("checkOut", checkOut);
  return apiRequest("/room-types" + (query.size ? "?" + query.toString() : ""));
}

export function getRoomById(id) {
  return apiRequest("/room-types/" + encodeURIComponent(id));
}

export function createBooking(booking) {
  return apiRequest("/bookings", { method: "POST", body: JSON.stringify(booking) });
}
