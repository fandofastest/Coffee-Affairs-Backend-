export type ApiErrorResponse = {
  error?: { code?: string; message?: string };
};

export function getAdminToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("admin_token");
}

export async function adminFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  const token = getAdminToken();

  const res = await fetch(path, {
    ...init,
    headers: {
      ...(init?.headers ?? {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json",
    },
  });

  const json = (await res.json().catch(() => ({}))) as T & ApiErrorResponse;

  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("admin_token");
    }
    return {
      ok: false,
      status: res.status,
      error: json.error?.message ?? "Request failed",
    };
  }

  return { ok: true, data: json as T };
}
