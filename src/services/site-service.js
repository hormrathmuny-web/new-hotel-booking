import { apiRequest } from "@/lib/api";

export function getSiteContent() {
  return apiRequest("/site");
}
