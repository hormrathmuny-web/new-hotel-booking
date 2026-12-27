import { apiRequest } from "@/lib/api";

export function getHallCatalog() {
  return apiRequest("/halls");
}

export function createHallRequest(request) {
  return apiRequest("/hall-requests", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export function cancelHallRequest(reference) {
  return apiRequest("/hall-requests/" + encodeURIComponent(reference) + "/cancel", {
    method: "PATCH",
  });
}
