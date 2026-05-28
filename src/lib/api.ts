const base = import.meta.env.VITE_API_BASE_URL ?? "";

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const { token, headers: extra, ...rest } = options;
  const headers = new Headers(extra);
  headers.set("Content-Type", "application/json");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  const res = await fetch(`${base}${path}`, { ...rest, headers });
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text) as unknown;
    } catch {
      data = { error: text };
    }
  }
  if (!res.ok) {
    const msg =
      typeof data === "object" && data !== null && "error" in data
        ? String((data as { error: unknown }).error)
        : res.statusText;
    throw new Error(msg || `Request failed: ${res.status}`);
  }
  return data as T;
}

export interface UserProfile {
  savedCities: string[];
  email: string;
  username: string;
  locationCity: string;
  locationCountry: string;
  alertsEnabled: boolean;
}

export type UserProfilePatch = Partial<
  Pick<UserProfile, "savedCities" | "username" | "locationCity" | "locationCountry" | "alertsEnabled">
>;

export async function fetchUserProfile(token: string): Promise<UserProfile> {
  const raw = await apiFetch<UserProfile>("/api/user/profile", { token });
  return {
    savedCities: Array.isArray(raw.savedCities) ? raw.savedCities : [],
    email: typeof raw.email === "string" ? raw.email : "",
    username: typeof raw.username === "string" ? raw.username : "",
    locationCity: typeof raw.locationCity === "string" ? raw.locationCity : "",
    locationCountry: typeof raw.locationCountry === "string" ? raw.locationCountry : "",
    alertsEnabled: Boolean(raw.alertsEnabled),
  };
}

export async function updateUserProfile(token: string, patch: UserProfilePatch): Promise<UserProfile> {
  return apiFetch<UserProfile>("/api/user/profile", {
    method: "PUT",
    token,
    body: JSON.stringify(patch),
  });
}
