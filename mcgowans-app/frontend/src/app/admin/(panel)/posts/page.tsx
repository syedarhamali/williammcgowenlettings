"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, ago } from "@/lib/admin";
import { PageHead, Toggle, useAdmin } from "@/components/admin/Shell";
import type { Post } from "@/lib/types";

export default function PostsAdmin() {
  const { notify } = useAdmin();
  const [rows, setRows] = useState<Post[] | null>(null);
  const [q, setQ] = useState("");
  const load = () => api<Post[]>("/admin/posts").then(setRows).catch((e) => notify(e.message, true));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = async (p: Post, published: boolean) => {
    try {
      const u = await api<Post>(`/admin/posts/${p.id}`, { method: "PATCH", body: { published } });
      setRows((r) => r?.map((x) => (x.id === p.id ? u : x)) ?? null);
      notify(published ? "Published" : "Moved to drafts");
    } catch (e) { notify((e as Error).message, true); }
  };
  const remove = async (p: Post) => {
    if (!confirm(`Delete “${p.title}”? This can't be undone.`)) return;
    try { await api(`/admin/posts/${p.id}`, { method: "DELETE" }); notify("Post deleted"); load(); }
    catch (e) { notify((e as Error).message, true); }
  };
  const shown = (rows ?? []).filter((p) => !q || p.title.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHead title="Journal" sub="Blog posts shown at /blog and on the home page.">
        <Link href="/admin/posts/new" className="b y">+ Write post</Link>
      </PageHead>
      <div className="filters"><input type="text" placeholder="Search posts…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search posts" /></div>
      <div className="card tbl-wrap">
        {!rows ? <div className="empty-st">Loading…</div> : shown.length === 0 ? (
          <div className="empty-st"><h3>{rows.length ? "No matches" : "No posts yet"}</h3>{!rows.length && <Link className="b y" href="/admin/posts/new" style={{ marginTop: 10 }}>Write your first post</Link>}</div>
        ) : (
          <table className="tbl">
            <thead><tr><th></th><th>Title</th><th className="hide-sm">Published</th><th>Live</th><th></th></tr></thead>
            <tbody>
              {shown.map((p) => {
                const scheduled = p.published && p.publishedAt && new Date(p.publishedAt) > new Date();
                return (
                  <tr key={p.id}>
                    <td style={{ width: 80 }}>{p.coverImage ? <img className="thumb" src={p.coverImage} alt="" /> : <div className="thumb" />}</td>
                    <td>
                      <Link href={`/admin/posts/${p.id}`} className="t">{p.title}</Link>
                      <div className="m">{p.tags.join(", ") || "No tags"} · edited {ago(p.updatedAt!)}</div>
                    </td>
                    <td className="hide-sm m">
                      {scheduled ? <span className="chip yellow">Scheduled {new Date(p.publishedAt!).toLocaleDateString("en-GB")}</span>
                        : p.published ? new Date(p.publishedAt!).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
                        : <span className="chip grey">Draft</span>}
                    </td>
                    <td><Toggle checked={!!p.published} onChange={(v) => toggle(p, v)} /></td>
                    <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                      {p.published && !scheduled && <a className="b sm" href={`/blog/${p.slug}`} target="_blank" rel="noopener" title="View on site">↗</a>}{" "}
                      <Link className="b sm" href={`/admin/posts/${p.id}`}>Edit</Link>{" "}
                      <button className="b sm danger" onClick={() => remove(p)} aria-label={`Delete ${p.title}`}>Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
