import { apiRequest } from "@/lib/api";

export function getSkybarCatalog() {
  return apiRequest("/skybar");
}

export function createSkybarReservation(reservation) {
  return apiRequest("/skybar-reservations", {
    method: "POST",
    body: JSON.stringify(reservation),
  });
}

export function cancelSkybarReservation(reference) {
  return apiRequest("/skybar-reservations/" + encodeURIComponent(reference) + "/cancel", {
    method: "PATCH",
  });
}
