import { getAdminToken, setAdminToken } from "@/lib/auth";

async function managementRequest(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
    cache: "no-store",
  });
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(body.message || "The hotel service could not complete the request.");
    error.status = response.status;
    error.details = body.errors || {};
    throw error;
  }

  return body.data ?? body;
}

export async function loginManagement(credentials) {
  const csrf = await managementRequest("/staff-auth/csrf");
  const result = await managementRequest("/staff-auth/login", {
    method: "POST",
    headers: { "X-CSRF-TOKEN": csrf.token },
    body: JSON.stringify(credentials),
  });

  if (result.user?.role === "admin" && result.token) {
    setAdminToken(result.token);
  }

  return result;
}

export function getManagementSession() {
  return managementRequest("/staff-auth/session");
}

export async function logoutManagement() {
  const csrf = await managementRequest("/staff-auth/csrf");

  return managementRequest("/staff-auth/logout", {
    method: "POST",
    headers: { "X-CSRF-TOKEN": csrf.token },
  });
}

export function getManagementToken() {
  return getAdminToken();
}
