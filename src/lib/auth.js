const TOKEN_KEY = "stayeasy.api-token";
const ADMIN_TOKEN_KEY = "stayeasy.admin-api-token";
const CUSTOMER_PROFILE_KEY = "stayeasy.customer-profile";

export function getToken() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(CUSTOMER_PROFILE_KEY);
}

export function hasToken() {
  return Boolean(getToken());
}

export function getCustomerProfile() {
  if (typeof window === "undefined") return null;
  try {
    const profile = window.localStorage.getItem(CUSTOMER_PROFILE_KEY);
    return profile ? JSON.parse(profile) : null;
  } catch {
    return null;
  }
}

export function setCustomerProfile(profile) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CUSTOMER_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    return;
  }
}

export function getAdminToken() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export function clearAdminToken() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ADMIN_TOKEN_KEY);
}
