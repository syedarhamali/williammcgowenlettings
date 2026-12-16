// Blog posts written in AI Agent (ai-agent-radium.vercel.app). They are read
// on the server and shown alongside the posts written in our own admin, so
// anything published there appears on /blog and the home page automatically.
//
// The posts are someone else's HTML, so it is cleaned to a safe set of tags
// before it reaches the page. If the service is slow or down the blog still
// works, just without these posts.
import "server-only";
import sanitizeHtml from "sanitize-html";
import type { Post } from "./types";

const POSTS_URL =
  process.env.AI_AGENT_POSTS_URL ||
  "https://ai-agent-radium.vercel.app/api/v1/sites/4caa3537-5c52-4806-a850-622125392045/posts";

/** New posts appear within this many seconds of being published in AI Agent. */
const REFRESH_SECONDS = 60;

type AgentPost = {
  id?: string;
  slug?: string;
  title?: string;
  excerpt?: string;
  content_html?: string;
  featured_image_url?: string | null;
  published_at?: string | null;
  author?: string | { name?: string } | null;
  tags?: unknown;
  categories?: unknown;
};

export type AgentPostDetail = Post & { html: string };

const httpsUrl = (u: unknown) => (typeof u === "string" && /^https:\/\//i.test(u.trim()) ? u.trim() : null);
const text = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const strings = (v: unknown) => (Array.isArray(v) ? v.filter((t): t is string => typeof t === "string" && !!t.trim()).map((t) => t.trim().slice(0, 40)).slice(0, 4) : []);

function toPost(p: AgentPost): Post | null {
  const slug = text(p.slug, 200);
  const title = text(p.title);
  if (!slug || !title || !/^[a-z0-9-]+$/i.test(slug)) return null;
  const author = typeof p.author === "string" ? p.author : p.author?.name;
  return {
    id: `agent-${slug}`,
    slug,
    title,
    excerpt: text(p.excerpt, 400),
    coverImage: httpsUrl(p.featured_image_url),
    author: text(author, 80) || "McGowans",
    // AI Agent's "tags" are SEO keywords (often 8+); its categories make better blog filters.
    tags: strings(Array.isArray(p.categories) && p.categories.length ? p.categories : p.tags),
    publishedAt: p.published_at && !isNaN(Date.parse(p.published_at)) ? p.published_at : null,
  };
}

const clean = (html: string) =>
  sanitizeHtml(html, {
    allowedTags: [
      "h2", "h3", "h4", "h5", "h6", "p", "br", "hr", "blockquote", "ul", "ol", "li", "strong", "b", "em", "i", "u", "s",
      "a", "img", "figure", "figcaption", "code", "pre", "table", "thead", "tbody", "tr", "th", "td",
    ],
    allowedAttributes: { a: ["href", "title", "rel", "target"], img: ["src", "alt", "title", "width", "height", "loading"], th: ["colspan", "rowspan"], td: ["colspan", "rowspan"] },
    allowedSchemes: ["https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["https"] },
    transformTags: {
      h1: "h2", // the page already has the post title as its h1
      a: (tag, attribs) => ({ tagName: "a", attribs: { ...attribs, rel: "noopener nofollow", target: "_blank" } }),
      img: (tag, attribs) => ({ tagName: "img", attribs: { ...attribs, loading: "lazy" } }),
    },
    // Drop images that aren't full https URLs (relative paths would point at our own site).
    exclusiveFilter: (frame) => frame.tag === "img" && !httpsUrl(frame.attribs.src),
  });

async function fetchJson(url: string): Promise<unknown> {
  try {
    const res = await fetch(url, { next: { revalidate: REFRESH_SECONDS }, signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    console.error("AI Agent posts unavailable:", (e as Error).message);
    return null;
  }
}

/** Published AI Agent posts, newest first. Empty if the service can't be reached. */
export async function getAgentPosts(): Promise<Post[]> {
  const json = (await fetchJson(`${POSTS_URL}?limit=50`)) as { posts?: AgentPost[] } | null;
  const list = Array.isArray(json?.posts) ? json.posts : [];
  return list.map(toPost).filter((p): p is Post => !!p);
}

/** One AI Agent post with its cleaned HTML, or null. */
export async function getAgentPost(slug: string): Promise<AgentPostDetail | null> {
  if (!/^[a-z0-9-]+$/i.test(slug)) return null;
  const json = (await fetchJson(`${POSTS_URL}/${encodeURIComponent(slug)}`)) as { post?: AgentPost } | null;
  const raw = json?.post;
  const post = raw ? toPost(raw) : null;
  return post && raw ? { ...post, html: clean(text(raw.content_html, 500_000)) } : null;
}
