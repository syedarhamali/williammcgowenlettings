// Markdown → HTML for blog posts. Raw HTML in posts is escaped and only
// http(s), mailto, tel and relative links/images are allowed.
import { Marked } from "marked";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const safeUrl = (u: string) => /^(https?:|mailto:|tel:|\/|#)/i.test(u.trim()) ? u : "#";

const md = new Marked({ gfm: true, breaks: false });
md.use({
  renderer: { html: ({ text }) => esc(text) },
  walkTokens(t) {
    if ((t.type === "link" || t.type === "image") && "href" in t) t.href = safeUrl(t.href as string);
  },
});

export const renderMarkdown = (src: string) => md.parse(src || "", { async: false }) as string;
