import { apiRequest } from "@/lib/api";

export function createBookingPayment(service, reference, currency) {
  return apiRequest("/payments", {
    method: "POST",
    body: JSON.stringify({ service, reference, currency }),
  });
}

export function verifyBookingPayment(id, qr) {
  return apiRequest(`/payments/${id}/verify`, {
    method: "POST",
    body: JSON.stringify({ qr }),
  });
}
