import { apiRequest } from "@/lib/api";

export function getAttractions() {
  return apiRequest("/attractions");
}

export function createConciergeInquiry(inquiry) {
  return apiRequest("/concierge-inquiries", {
    method: "POST",
    body: JSON.stringify(inquiry),
  });
}

export function cancelConciergeInquiry(reference) {
  return apiRequest("/concierge-inquiries/" + encodeURIComponent(reference) + "/cancel", {
    method: "PATCH",
  });
}
