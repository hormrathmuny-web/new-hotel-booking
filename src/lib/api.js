import { getAdminToken, getToken } from "./auth";

const backendUrl = (process.env.BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

function apiBase() {
  return typeof window === "undefined" ? `${backendUrl}/api` : "/api";
}

export async function apiRequest(path, options = {}) {
  const { token: explicitToken, ...requestOptions } = options;
  const bodyIsFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers = { Accept: "application/json", ...options.headers };

  if (options.body && !bodyIsFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const token = Object.prototype.hasOwnProperty.call(options, "token")
    ? explicitToken
    : path.startsWith("/admin/") ? getAdminToken() : getToken();
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(apiBase() + path, {
    ...requestOptions,
    headers,
    cache: "no-store",
  });
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(body.message || "The hotel service could not complete the request.");
    error.status = response.status;
    error.details = body.errors || {};
    throw error;
  }

  return body.data;
}

export function firstErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (error?.details) {
    const values = Object.values(error.details);
    if (values.length > 0 && values[0]?.[0]) return values[0][0];
  }

  return error?.message || fallback;
}
