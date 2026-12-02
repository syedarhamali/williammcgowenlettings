"use client";
// Browser-side client for the admin API. Requests go to /api/* which Next.js
// proxies to the Node.js backend, so the session cookie is same-origin.

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function api<T = unknown>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const isForm = typeof FormData !== "undefined" && opts.body instanceof FormData;
  const res = await fetch(`/api${path}`, {
    method: opts.method || (opts.body ? "POST" : "GET"),
    headers: opts.body && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: opts.body ? (isForm ? (opts.body as FormData) : JSON.stringify(opts.body)) : undefined,
    credentials: "same-origin",
    cache: "no-store",
  });
  if (res.status === 401 && !path.startsWith("/auth/login")) {
    const next = encodeURIComponent(location.pathname + location.search);
    window.location.assign(`/admin/login?next=${next}`); // hard redirect: session expired
    throw new ApiError(401, "Not signed in");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string }).error || `Request failed (${res.status})`);
  return data as T;
}

/** Upload images one per request (Vercel caps request bodies at 4.5 MB). */
export async function uploadImages(files: FileList | File[]): Promise<string[]> {
  const urls: string[] = [];
  for (const f of Array.from(files)) {
    if (f.size > 4 * 1024 * 1024) throw new ApiError(400, `"${f.name}" is larger than 4 MB — please resize it first.`);
    const fd = new FormData();
    fd.append("files", f);
    urls.push(...(await api<{ urls: string[] }>("/admin/uploads", { body: fd })).urls);
  }
  return urls;
}

export const ago = (d: string) => {
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`;
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
