// Every call to our Express API goes through this function.
// The login cookie is sent by the browser automatically (same site);
// server errors are turned into normal JS errors.

// Sent when the server answers 401: the session ended (expired or logged out)
export const LOGGED_OUT_EVENT = "campusjai-logged-out";

export async function api(path, { method = "GET", body } = {}) {
  const response = await fetch("/api" + path, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) window.dispatchEvent(new Event(LOGGED_OUT_EVENT));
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
