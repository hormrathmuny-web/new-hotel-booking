import { apiRequest } from "@/lib/api";

export function getAdminPropertyOwners() {
  return apiRequest("/admin/property-owners");
}

export function createAdminPropertyOwner(owner) {
  return apiRequest("/admin/property-owners", { method: "POST", body: JSON.stringify(owner) });
}

export function updateAdminPropertyOwner(id, changes) {
  return apiRequest("/admin/property-owners/" + id, { method: "PATCH", body: JSON.stringify(changes) });
}

export function getAdminRoomTypes() {
  return apiRequest("/admin/room-types");
}

export function createAdminRoomType(formData) {
  return apiRequest("/admin/room-types", { method: "POST", body: formData });
}

export function updateAdminRoomType(id, formData) {
  return apiRequest("/admin/room-types/" + id, { method: "POST", body: formData });
}

export function deleteAdminRoomType(id) {
  return apiRequest("/admin/room-types/" + id, { method: "DELETE" });
}

export function getAdminAttractions() {
  return apiRequest("/admin/attractions");
}

export function createAdminAttraction(formData) {
  return apiRequest("/admin/attractions", { method: "POST", body: formData });
}

export function updateAdminAttraction(id, formData) {
  return apiRequest("/admin/attractions/" + id, { method: "POST", body: formData });
}

export function deleteAdminAttraction(id) {
  return apiRequest("/admin/attractions/" + id, { method: "DELETE" });
}

export function getAdminBookings() {
  return apiRequest("/admin/bookings");
}

export function getAdminPayments(filters = {}) {
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
  return apiRequest("/admin/payments" + (query.size ? "?" + query.toString() : ""));
}

export function getAdminPaymentConfiguration() {
  return apiRequest("/admin/payments/configuration");
}

export function updateAdminBooking(id, status) {
  return apiRequest("/admin/bookings/" + id, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function getAdminHallRequests() {
  return apiRequest("/admin/hall-requests");
}

export function updateAdminHallRequest(id, status) {
  return apiRequest("/admin/hall-requests/" + id, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function getAdminRestaurantReservations() {
  return apiRequest("/admin/restaurant-reservations");
}

export function updateAdminRestaurantReservation(id, status) {
  return apiRequest("/admin/restaurant-reservations/" + id, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function getAdminSkybarReservations() {
  return apiRequest("/admin/skybar-reservations");
}

export function updateAdminSkybarReservation(id, status) {
  return apiRequest("/admin/skybar-reservations/" + id, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function getAdminConciergeInquiries() {
  return apiRequest("/admin/concierge-inquiries");
}

export function getAdminActivityLogs(filters = {}) {
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
  const suffix = query.toString();
  return apiRequest("/admin/activity-logs" + (suffix ? "?" + suffix : ""));
}

export function getAdminCustomers(filters = {}) {
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
  const suffix = query.toString();
  return apiRequest("/admin/customers" + (suffix ? "?" + suffix : ""));
}

export function updateAdminCustomer(id, changes) {
  return apiRequest("/admin/customers/" + id, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function updateAdminConciergeInquiry(id, status) {
  return apiRequest("/admin/concierge-inquiries/" + id, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function updateAdminSiteSettings(formData) {
  return apiRequest("/admin/site-settings", { method: "POST", body: formData });
}
