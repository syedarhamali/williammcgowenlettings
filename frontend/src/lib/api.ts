// Server-side fetch helpers for the public site (used in Server Components).
import "server-only";
import { unstable_rethrow } from "next/navigation";
import { cookies } from "next/headers";
import type { Post, PostDetail, Property, PropertyDetail } from "./types";
import { DEFAULTS, mergeContent, type ContentKey, type ContentOf } from "./content";
import { getAgentPost, getAgentPosts, type AgentPostDetail } from "./agentBlog";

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
const time = (p: Post) => (p.publishedAt ? Date.parse(p.publishedAt) : 0);

/** Blog posts from our admin plus those published in AI Agent, newest first. Our own post wins if both use a slug. */
export const getPosts = async (q: { limit?: number; tag?: string } = {}) => {
  const qs = new URLSearchParams();
  if (q.limit) qs.set("limit", String(q.limit));
  if (q.tag) qs.set("tag", q.tag);
  const [own, agent] = await Promise.all([get<Post[]>(`/api/posts${qs.size ? "?" + qs : ""}`), getAgentPosts()]);
  const ours = own ?? [];
  const taken = new Set(ours.map((p) => p.slug));
  const extra = agent.filter((p) => !taken.has(p.slug) && (!q.tag || p.tags.includes(q.tag)));
  const all = [...ours, ...extra].sort((a, b) => time(b) - time(a));
  return q.limit ? all.slice(0, q.limit) : all;
};

/** A post from our admin (Markdown in `content`) or, failing that, from AI Agent (clean HTML in `html`). */
export const getPost = async (slug: string): Promise<(PostDetail & { html?: string }) | null> => {
  const own = await get<PostDetail>(`/api/posts/${encodeURIComponent(slug)}`);
  if (own) return own;
  const agent: AgentPostDetail | null = await getAgentPost(slug);
  if (!agent) return null;
  const more = (await getPosts({ limit: 4 })).filter((p) => p.slug !== slug).slice(0, 3);
  return { ...agent, content: "", more };
};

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
