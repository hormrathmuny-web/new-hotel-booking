import { apiRequest } from "@/lib/api";

export function loginAdmin(credentials) {
  return apiRequest("/admin/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
    token: null,
  });
}

export function getAdminCurrentUser() {
  return apiRequest("/admin/auth/me");
}

export function logoutAdmin() {
  return apiRequest("/admin/auth/logout", { method: "POST" });
}
