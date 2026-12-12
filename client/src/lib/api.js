// Every call to our Express API goes through this function.
// It adds the logged-in user's id and turns server errors into normal JS errors.
import { getSavedUser } from "./auth.jsx";

export async function api(path, { method = "GET", body } = {}) {
  const user = getSavedUser();
  const headers = { "Content-Type": "application/json" };
  if (user) headers["x-user-id"] = String(user.id);

  const response = await fetch("/api" + path, {
    method: method,
    headers: headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }
  return data;
}

// { search: "ai", tags: ["a", "b"] } -> "?search=ai&tags=a,b"  (empty values are skipped)
export function toQuery(params) {
  const parts = [];
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value) && value.length === 0) continue;
    const text = Array.isArray(value) ? value.join(",") : value;
    parts.push(`${key}=${encodeURIComponent(text)}`);
  }
  return parts.length ? "?" + parts.join("&") : "";
}
