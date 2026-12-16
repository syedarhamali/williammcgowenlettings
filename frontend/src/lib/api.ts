// Server-side fetch helpers for the public site (used in Server Components).
import "server-only";
import { unstable_rethrow } from "next/navigation";
import { cookies } from "next/headers";
import type { Post, PostDetail, Property, PropertyDetail } from "./types";
import { DEFAULTS, mergeContent, type ContentKey, type ContentOf } from "./content";

// Read at request time: on Vercel, BACKEND_URL is injected at runtime by the service binding.
const base = () => process.env.BACKEND_URL || "http://localhost:4000";

/** Admin live preview: the editor sets mg_preview=1, and the admin's session cookie proves who they are. */
async function previewAuth(): Promise<string | null> {
  const jar = await cookies();
  if (jar.get("mg_preview")?.value !== "1") return null;
  return jar.get("mg_session")?.value ?? null;
}

async function get<T>(path: string): Promise<T | null> {
  const token = await previewAuth();
  const url = token ? base() + path + (path.includes("?") ? "&" : "?") + "preview=1" : base() + path;
  const res = await fetch(url, { cache: "no-store", headers: token ? { Authorization: `Bearer ${token}` } : undefined });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

export const getProperties = async (q: Record<string, string | undefined> = {}) => {
  const qs = new URLSearchParams(Object.entries(q).filter(([, v]) => v) as [string, string][]);
  return (await get<Property[]>(`/api/properties${qs.size ? "?" + qs : ""}`)) ?? [];
};
export const getProperty = (slug: string) => get<PropertyDetail>(`/api/properties/${encodeURIComponent(slug)}`);
export const getPosts = async (q: { limit?: number; tag?: string } = {}) => {
  const qs = new URLSearchParams();
  if (q.limit) qs.set("limit", String(q.limit));
  if (q.tag) qs.set("tag", q.tag);
  return (await get<Post[]>(`/api/posts${qs.size ? "?" + qs : ""}`)) ?? [];
};
export const getPost = (slug: string) => get<PostDetail>(`/api/posts/${encodeURIComponent(slug)}`);

/* ---------- Editable content ---------- */

/** Load saved content for the given page keys, merged over the defaults. */
export async function getContent<K extends ContentKey>(...keys: K[]): Promise<{ [P in K]: ContentOf<P> }> {
  let saved: Record<string, unknown> = {};
  try {
    saved = (await get<Record<string, unknown>>(`/api/content?keys=${keys.join(",")}`)) ?? {};
  } catch (e) {
    unstable_rethrow(e); // let Next.js's own control-flow errors through
    console.error("Could not load content, using defaults:", (e as Error).message);
  }
  return Object.fromEntries(keys.map((k) => [k, mergeContent(DEFAULTS[k], saved[k])])) as { [P in K]: ContentOf<P> };
}
