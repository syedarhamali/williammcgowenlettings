"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { api, uploadImages } from "@/lib/admin";
import { renderMarkdown } from "@/lib/markdown";
import type { Post } from "@/lib/types";
import { SingleImage } from "./Images";
import { PageHead, Toggle, useAdmin } from "./Shell";
import { LivePreview, usePreviewCookie } from "./LivePreview";
import { usePreviewPanel } from "./usePreviewPanel";

type Draft = { title: string; slug: string; excerpt: string; content: string; coverImage: string; author: string; tags: string; published: boolean; publishedAt: string };

const toLocal = (d?: string | null) => {
  if (!d) return "";
  const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 16);
};
const fromPost = (p?: Post): Draft => ({
  title: p?.title ?? "", slug: p?.slug ?? "", excerpt: p?.excerpt ?? "", content: p?.content ?? "",
  coverImage: p?.coverImage ?? "", author: p?.author ?? "McGowans", tags: (p?.tags ?? []).join(", "),
  published: p?.published ?? false, publishedAt: toLocal(p?.publishedAt),
});

const TOOLS: [string, string, string, string][] = [
  ["B", "Bold", "**", "**"], ["I", "Italic", "_", "_"], ["H2", "Heading", "\n## ", ""], ["H3", "Subheading", "\n### ", ""],
  ["•", "Bullet list", "\n- ", ""], ["1.", "Numbered list", "\n1. ", ""], ["❝", "Quote", "\n> ", ""], ["🔗", "Link", "[", "](https://)"],
];

export function PostForm({ initial }: { initial?: Post }) {
  const router = useRouter();
  const { notify } = useAdmin();
  const [d, setD] = useState<Draft>(fromPost(initial));
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [version, setVersion] = useState(0);
  const [showPreview, togglePreview] = usePreviewPanel();
  usePreviewCookie();
  const ta = useRef<HTMLTextAreaElement>(null);
  const imgInput = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const html = useMemo(() => (tab === "preview" ? renderMarkdown(d.content) : ""), [tab, d.content]);
  const words = d.content.trim() ? d.content.trim().split(/\s+/).length : 0;

  const wrap = (before: string, after: string) => {
    const el = ta.current; if (!el) return;
    const { selectionStart: s, selectionEnd: e, value } = el;
    const sel = value.slice(s, e);
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    set("content", next);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + before.length, s + before.length + sel.length); });
  };
  const insertImage = async (files: FileList | null) => {
    if (!files?.length) return;
    try { const [url] = await uploadImages([files[0]]); wrap(`\n![`, `](${url})\n`); notify("Image inserted"); }
    catch (e) { notify((e as Error).message, true); }
    finally { if (imgInput.current) imgInput.current.value = ""; }
  };

  const save = async (publish?: boolean) => {
    if (!d.title.trim()) { setErr("Please add a title."); return; }
    setBusy(true); setErr("");
    const body = { ...d, published: publish ?? d.published, publishedAt: d.publishedAt ? new Date(d.publishedAt).toISOString() : undefined };
    try {
      const saved = initial
        ? await api<Post>(`/admin/posts/${initial.id}`, { method: "PUT", body })
        : await api<Post>("/admin/posts", { body });
      setD(fromPost(saved));
      setVersion((v) => v + 1);
      notify(saved.published ? "Saved — published" : "Draft saved");
      if (!initial) router.replace(`/admin/posts/${saved.id}`);
    } catch (e) { setErr((e as Error).message); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }}>
      <PageHead title={initial ? "Edit post" : "New post"} sub={initial ? `/blog/${initial.slug}` : "Write an article for the McGowans journal."}>
        {!showPreview && <button type="button" className="b" onClick={() => togglePreview(true)}>Show preview</button>}
        <Link href="/admin/posts" className="b">Cancel</Link>
        {initial?.published && <a href={`/blog/${initial.slug}`} target="_blank" rel="noopener" className="b">View ↗</a>}
        {!d.published && <button type="button" className="b" disabled={busy} onClick={() => save(false)}>Save draft</button>}
        <button type="button" className="b y" disabled={busy} onClick={() => save(true)}>{busy ? "Saving…" : d.published ? "Update" : "Publish"}</button>
      </PageHead>
      {err && <div className="alert err" role="alert" style={{ marginBottom: 16 }}>{err}</div>}

      <div className={`ce-split ${showPreview ? "with-preview" : ""}`}>
        <div className="ce-main">
      <div className="form">
        <div className="col">
          <div className="card pad" style={{ display: "grid", gap: 14 }}>
            <div className="fld"><label htmlFor="title">Title *</label>
              <input id="title" value={d.title} onChange={(e) => set("title", e.target.value)} style={{ fontSize: "1.2rem", fontWeight: 500 }} placeholder="Article title" required /></div>
            <div className="fld"><label htmlFor="excerpt">Summary</label>
              <textarea id="excerpt" rows={2} value={d.excerpt} onChange={(e) => set("excerpt", e.target.value)} maxLength={400} style={{ minHeight: 60 }} placeholder="One or two sentences shown on the journal page and in search results." /></div>
          </div>

          <div className="card pad">
            <div className="tabs">
              <button type="button" className={tab === "write" ? "on" : ""} onClick={() => setTab("write")}>Write</button>
              <button type="button" className={tab === "preview" ? "on" : ""} onClick={() => setTab("preview")}>Preview</button>
              <span style={{ marginLeft: "auto", alignSelf: "center", fontSize: ".8rem", color: "#6b6b6b" }}>{words} words · ~{Math.max(1, Math.round(words / 220))} min read</span>
            </div>
            {tab === "write" ? (
              <>
                <div className="row" style={{ marginBottom: 8, gap: 4 }}>
                  {TOOLS.map(([l, t, b, a]) => <button key={t} type="button" className="b sm" title={t} aria-label={t} onClick={() => wrap(b, a)}>{l}</button>)}
                  <button type="button" className="b sm" title="Insert image" onClick={() => imgInput.current?.click()}>🖼 Image</button>
                  <input ref={imgInput} type="file" accept="image/*" hidden onChange={(e) => insertImage(e.target.files)} />
                </div>
                <textarea ref={ta} className="code" value={d.content} onChange={(e) => set("content", e.target.value)} aria-label="Post content (Markdown)"
                  placeholder={"Write your article here.\n\n## A heading\n\nUse **bold**, _italic_, [links](https://…) and lists:\n- One\n- Two"} />
                <p style={{ fontSize: ".78rem", color: "#6b6b6b", marginTop: 6 }}>Formatting uses Markdown. Switch to Preview to see how it will look.</p>
              </>
            ) : (
              <div className="preview prose" dangerouslySetInnerHTML={{ __html: html || "<p style='color:#999'>Nothing to preview yet.</p>" }} />
            )}
          </div>
        </div>

        <div className="col sticky">
          <div className="card pad" style={{ display: "grid", gap: 14 }}>
            <h2 style={{ marginBottom: 0 }}>Publishing</h2>
            <Toggle checked={d.published} onChange={(v) => set("published", v)} label="Published" />
            <div className="fld"><label htmlFor="publishedAt">Publish date</label>
              <input id="publishedAt" type="datetime-local" value={d.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} />
              <span className="hint">Leave empty to use the time you publish. A future date schedules the post.</span></div>
          </div>
          <div className="card pad"><h2>Cover image</h2><SingleImage value={d.coverImage} onChange={(v) => set("coverImage", v)} /></div>
          <div className="card pad" style={{ display: "grid", gap: 14 }}>
            <h2 style={{ marginBottom: 0 }}>Details</h2>
            <div className="fld"><label htmlFor="tags">Tags</label><input id="tags" value={d.tags} onChange={(e) => set("tags", e.target.value)} placeholder="Tenants, Guides" /><span className="hint">Comma separated.</span></div>
            <div className="fld"><label htmlFor="author">Author</label><input id="author" value={d.author} onChange={(e) => set("author", e.target.value)} /></div>
            <div className="fld"><label htmlFor="slug">URL slug</label><input id="slug" value={d.slug} onChange={(e) => set("slug", e.target.value)} placeholder="auto from title" /></div>
          </div>
        </div>
      </div>
        </div>
        {showPreview && (
          <aside className="ce-preview">
            <LivePreview path={initial ? `/blog/${initial.slug}` : null} version={version} status={initial ? "Shows the saved article — save to update. Drafts are visible only to you." : "Save once to see the page"} onClose={() => togglePreview(false)} />
          </aside>
        )}
      </div>
      <button type="submit" hidden />
    </form>
  );
}
