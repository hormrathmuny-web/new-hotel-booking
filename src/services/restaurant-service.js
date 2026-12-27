import { apiRequest } from "@/lib/api";

export function getRestaurantCatalog() {
  return apiRequest("/restaurant");
}

export function createRestaurantReservation(reservation) {
  return apiRequest("/restaurant-reservations", {
    method: "POST",
    body: JSON.stringify(reservation),
  });
}

export function cancelRestaurantReservation(reference) {
  return apiRequest("/restaurant-reservations/" + encodeURIComponent(reference) + "/cancel", {
    method: "PATCH",
  });
}
