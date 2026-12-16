"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/admin";
import type { Property } from "@/lib/types";
import { ImageList } from "./Images";
import { PageHead, Toggle, useAdmin } from "./Shell";
import { LivePreview, usePreviewCookie } from "./LivePreview";
import { usePreviewPanel } from "./usePreviewPanel";

type Draft = {
  title: string; slug: string; fullAddress: string; area: string; type: string; typeLabel: string;
  price: string; priceLabel: string; billsIncluded: boolean; status: string; published: boolean; featured: boolean;
  beds: string; baths: string; parking: string; images: string[]; description: string; features: string;
  mapQuery: string; sortOrder: string;
};

const fromProperty = (p?: Property): Draft => ({
  title: p?.title ?? "", slug: p?.slug ?? "", fullAddress: p?.fullAddress ?? "", area: p?.area ?? "NW10",
  type: p?.type ?? "room", typeLabel: p?.typeLabel ?? "", price: p ? String(p.price) : "", priceLabel: p?.priceLabel ?? "",
  billsIncluded: p?.billsIncluded ?? false, status: p?.status ?? "available", published: p?.published ?? false,
  featured: p?.featured ?? false, beds: p ? String(p.beds) : "1", baths: p?.baths != null ? String(p.baths) : "",
  parking: p?.parking ?? "", images: p?.images ?? [], description: p?.description ?? "",
  features: (p?.features ?? []).join("\n"), mapQuery: p?.mapQuery ?? "", sortOrder: p ? String(p.sortOrder) : "0",
});

export function PropertyForm({ initial }: { initial?: Property }) {
  const router = useRouter();
  const { notify } = useAdmin();
  const [d, setD] = useState<Draft>(fromProperty(initial));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [version, setVersion] = useState(0);
  const [showPreview, togglePreview] = usePreviewPanel();
  usePreviewCookie();
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const txt = (k: keyof Draft) => ({ value: d[k] as string, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(k, e.target.value as never) });

  const save = async (publish?: boolean) => {
    if (!d.title.trim()) { setErr("Please give the property a title."); return; }
    if (!d.price || +d.price <= 0) { setErr("Please enter the monthly rent."); return; }
    setBusy(true); setErr("");
    const body = { ...d, published: publish ?? d.published, features: d.features.split("\n") };
    try {
      const saved = initial
        ? await api<Property>(`/admin/properties/${initial.id}`, { method: "PUT", body })
        : await api<Property>("/admin/properties", { body });
      setD(fromProperty(saved));
      setVersion((v) => v + 1);
      notify(saved.published ? "Saved — live on the website" : "Saved as unpublished");
      if (!initial) router.replace(`/admin/properties/${saved.id}`);
    } catch (e) { setErr((e as Error).message); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }}>
      <PageHead title={initial ? initial.title : "New property"} sub={initial ? `/rentals/${initial.slug}` : "Add a room, flat or house to the Rentals page."}>
        {!showPreview && <button type="button" className="b" onClick={() => togglePreview(true)}>Show preview</button>}
        <Link href="/admin/properties" className="b">Cancel</Link>
        {initial?.published && <a href={`/rentals/${initial.slug}`} target="_blank" rel="noopener" className="b">View ↗</a>}
        {!d.published && <button type="button" className="b" disabled={busy} onClick={() => save(false)}>Save draft</button>}
        <button type="button" className="b y" disabled={busy} onClick={() => save(true)}>{busy ? "Saving…" : d.published ? "Update" : "Publish"}</button>
      </PageHead>
      {err && <div className="alert err" role="alert" style={{ marginBottom: 16 }}>{err}</div>}

      <div className={`ce-split ${showPreview ? "with-preview" : ""}`}>
        <div className="ce-main">
      <div className="form">
        <div className="col">
          <div className="card pad" style={{ display: "grid", gap: 14 }}>
            <h2 style={{ marginBottom: 0 }}>Details</h2>
            <div className="fld"><label htmlFor="title">Title *</label><input id="title" {...txt("title")} placeholder="e.g. Dawpool Road, NW2" required /><span className="hint">Short name shown on listing cards.</span></div>
            <div className="fld"><label htmlFor="fullAddress">Full headline</label><input id="fullAddress" {...txt("fullAddress")} placeholder="e.g. Dawpool Road, Double Room, NW2 7LD" /><span className="hint">Shown as the main heading on the property page. Defaults to the title.</span></div>
            <div className="f3">
              <div className="fld"><label htmlFor="type">Type</label>
                <select id="type" {...txt("type")}><option value="room">Room</option><option value="flat">Flat / apartment</option><option value="house">House</option></select></div>
              <div className="fld"><label htmlFor="typeLabel">Type label</label><input id="typeLabel" {...txt("typeLabel")} placeholder="e.g. Room (HMO house)" /></div>
              <div className="fld"><label htmlFor="area">Area / postcode</label><input id="area" {...txt("area")} list="areas" placeholder="NW10" />
                <datalist id="areas"><option value="NW10" /><option value="NW2" /><option value="NW9" /><option value="NW6" /></datalist></div>
            </div>
            <div className="f3">
              <div className="fld"><label htmlFor="beds">Bedrooms</label><input id="beds" type="number" min={0} {...txt("beds")} /></div>
              <div className="fld"><label htmlFor="baths">Bathrooms</label><input id="baths" type="number" min={0} {...txt("baths")} placeholder="—" /></div>
              <div className="fld"><label htmlFor="parking">Parking</label><input id="parking" {...txt("parking")} placeholder="e.g. Allocated" /></div>
            </div>
          </div>

          <div className="card pad">
            <h2>Photos</h2>
            <ImageList value={d.images} onChange={(v) => set("images", v)} />
            <p className="hint" style={{ marginTop: 10, fontSize: ".8rem", color: "#6b6b6b" }}>The first photo is used as the cover. Use the arrows to reorder.</p>
          </div>

          <div className="card pad" style={{ display: "grid", gap: 14 }}>
            <h2 style={{ marginBottom: 0 }}>Description</h2>
            <div className="fld"><label htmlFor="description">About this home</label><textarea id="description" rows={8} {...txt("description")} /><span className="hint">Leave a blank line between paragraphs.</span></div>
            <div className="fld"><label htmlFor="features">Key features</label><textarea id="features" rows={6} {...txt("features")} placeholder={"Bills included\nCommunal gardens\nAllocated parking"} /><span className="hint">One feature per line.</span></div>
            <div className="fld"><label htmlFor="mapQuery">Map location</label><input id="mapQuery" {...txt("mapQuery")} placeholder="e.g. Dawpool Road, London NW2 7LD" /><span className="hint">Used for the Google map. Defaults to the full headline.</span></div>
          </div>
        </div>

        <div className="col sticky">
          <div className="card pad" style={{ display: "grid", gap: 14 }}>
            <h2 style={{ marginBottom: 0 }}>Visibility</h2>
            <Toggle checked={d.published} onChange={(v) => set("published", v)} label="Published on website" />
            <Toggle checked={d.featured} onChange={(v) => set("featured", v)} label="Feature on home page" />
            <div className="fld"><label htmlFor="status">Availability</label>
              <select id="status" {...txt("status")}><option value="available">Available</option><option value="let">Let agreed</option></select></div>
          </div>
          <div className="card pad" style={{ display: "grid", gap: 14 }}>
            <h2 style={{ marginBottom: 0 }}>Rent</h2>
            <div className="fld"><label htmlFor="price">Monthly rent (£) *</label><input id="price" type="number" min={0} {...txt("price")} placeholder="1050" required /></div>
            <div className="fld"><label htmlFor="priceLabel">Display price (optional)</label><input id="priceLabel" {...txt("priceLabel")} placeholder="e.g. ~£1,000 or From £950" /></div>
            <Toggle checked={d.billsIncluded} onChange={(v) => set("billsIncluded", v)} label="Bills included" />
          </div>
          <div className="card pad" style={{ display: "grid", gap: 14 }}>
            <h2 style={{ marginBottom: 0 }}>Advanced</h2>
            <div className="fld"><label htmlFor="slug">URL slug</label><input id="slug" {...txt("slug")} placeholder="auto from title" /></div>
            <div className="fld"><label htmlFor="sortOrder">Sort order</label><input id="sortOrder" type="number" {...txt("sortOrder")} /><span className="hint">Lower numbers show first.</span></div>
          </div>
        </div>
      </div>
        </div>
        {showPreview && (
          <aside className="ce-preview">
            <LivePreview path={initial ? `/rentals/${initial.slug}` : null} version={version} status={initial ? "Shows the saved listing — save to update. Unpublished listings are visible only to you." : "Save once to see the page"} onClose={() => togglePreview(false)} />
          </aside>
        )}
      </div>
      <button type="submit" hidden />
    </form>
  );
}
