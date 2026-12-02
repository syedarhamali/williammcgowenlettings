"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/admin";
import { PageHead, Toggle, useAdmin } from "@/components/admin/Shell";
import type { Property } from "@/lib/types";

export default function PropertiesAdmin() {
  const { notify } = useAdmin();
  const [rows, setRows] = useState<Property[] | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("");

  const load = () => api<Property[]>("/admin/properties").then(setRows).catch((e) => notify(e.message, true));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const patch = async (p: Property, body: Partial<Property>, msg: string) => {
    setRows((r) => r?.map((x) => (x.id === p.id ? { ...x, ...body } : x)) ?? null);
    try { await api(`/admin/properties/${p.id}`, { method: "PATCH", body }); notify(msg); }
    catch (e) { notify((e as Error).message, true); load(); }
  };
  const remove = async (p: Property) => {
    if (!confirm(`Delete “${p.title}”? This can't be undone. (To hide it instead, unpublish it.)`)) return;
    try { await api(`/admin/properties/${p.id}`, { method: "DELETE" }); notify("Property deleted"); load(); }
    catch (e) { notify((e as Error).message, true); }
  };

  const shown = useMemo(() => (rows ?? []).filter((p) =>
    (!q || `${p.title} ${p.fullAddress} ${p.area}`.toLowerCase().includes(q.toLowerCase())) &&
    (!filter || (filter === "draft" ? !p.published : filter === "live" ? p.published : p.status === filter))), [rows, q, filter]);

  return (
    <>
      <PageHead title="Properties" sub="Rooms, flats and houses shown on the Rentals page.">
        <Link href="/admin/properties/new" className="b y">+ Add property</Link>
      </PageHead>

      <div className="filters">
        <input type="text" placeholder="Search by address or area…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search properties" />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter">
          <option value="">All</option><option value="live">Published</option><option value="draft">Unpublished</option>
          <option value="available">Available</option><option value="let">Let agreed</option>
        </select>
      </div>

      <div className="card tbl-wrap">
        {!rows ? <div className="empty-st">Loading…</div> : shown.length === 0 ? (
          <div className="empty-st"><h3>{rows.length ? "No matches" : "No properties yet"}</h3>{rows.length ? "Try a different search." : <Link className="b y" href="/admin/properties/new" style={{ marginTop: 10 }}>Add your first property</Link>}</div>
        ) : (
          <table className="tbl">
            <thead><tr><th></th><th>Property</th><th className="hide-sm">Rent</th><th>Status</th><th>Published</th><th className="hide-sm">Featured</th><th></th></tr></thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.id}>
                  <td style={{ width: 80 }}>{p.images[0] ? <img className="thumb" src={p.images[0]} alt="" /> : <div className="thumb" />}</td>
                  <td>
                    <Link href={`/admin/properties/${p.id}`} className="t">{p.title}</Link>
                    <div className="m">{p.typeLabel} · {p.beds} bed{p.beds === 1 ? "" : "s"} · {p.area}{p._count?.enquiries ? ` · ${p._count.enquiries} enquir${p._count.enquiries === 1 ? "y" : "ies"}` : ""}</div>
                  </td>
                  <td className="hide-sm">{p.priceDisplay}<span className="m"> pcm</span></td>
                  <td>
                    <select value={p.status} onChange={(e) => patch(p, { status: e.target.value as Property["status"] }, e.target.value === "let" ? "Marked as let agreed" : "Marked as available")}
                      style={{ width: "auto", padding: "4px 8px", fontSize: ".84rem" }} aria-label={`Status of ${p.title}`}>
                      <option value="available">Available</option><option value="let">Let agreed</option>
                    </select>
                  </td>
                  <td><Toggle checked={p.published} onChange={(v) => patch(p, { published: v }, v ? "Published — now live on the site" : "Unpublished — hidden from the site")} /></td>
                  <td className="hide-sm"><Toggle checked={p.featured} onChange={(v) => patch(p, { featured: v }, v ? "Featured on the home page" : "Removed from featured")} /></td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    {p.published && <a className="b sm" href={`/rentals/${p.slug}`} target="_blank" rel="noopener" title="View on site">↗</a>}{" "}
                    <Link className="b sm" href={`/admin/properties/${p.id}`}>Edit</Link>{" "}
                    <button className="b sm danger" onClick={() => remove(p)} aria-label={`Delete ${p.title}`}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
