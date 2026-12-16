"use client";
// Generic editor for a page's content, built from its field definitions in
// src/lib/content.ts. Handles text, images, PDFs, repeatable lists and hours.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, uploadImages, ago } from "@/lib/admin";
import { DAYS, DEFAULTS, PAGES, mergeContent, type ContentKey, type Field, type PageDef, type Week } from "@/lib/content";
import { hourRows } from "@/lib/hours";
import { ImageList, SingleImage } from "./Images";
import { PageHead, Toggle, useAdmin } from "./Shell";
import { LivePreview, usePreviewCookie } from "./LivePreview";
import { usePreviewPanel } from "./usePreviewPanel";

type Obj = Record<string, unknown>;
type Saved = { data: Obj; draft?: Obj | null; updatedAt: string | null; updatedBy: string | null };

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const emptyFor = (fields: Field[]): Obj =>
  Object.fromEntries(fields.map((f) => [f.key, f.type === "list" || f.type === "images" ? [] : f.type === "hours" ? DAYS.map(() => ({ closed: true, open: "", close: "" })) : ""]));

/** Pages that can be previewed (for site-wide settings you can pick which one). */
const PREVIEW_PATHS = PAGES.filter((p) => p.path).map((p) => ({ label: p.title, path: p.path! }));

export function ContentEditor({ page }: { page: PageDef }) {
  const { notify } = useAdmin();
  const defaults = DEFAULTS[page.key as ContentKey] as Obj;
  const [data, setData] = useState<Obj | null>(null);
  const [meta, setMeta] = useState<{ updatedAt: string | null; updatedBy: string | null }>({ updatedAt: null, updatedBy: null });
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [showPreview, togglePreview] = usePreviewPanel();
  const [previewPath, setPreviewPath] = useState(page.path ?? (page.key === "site" ? "/contact" : "/"));
  const original = useRef<Obj | null>(null);
  const draftTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  usePreviewCookie();

  useEffect(() => {
    api<Saved>(`/admin/content/${page.key}`).then((r) => {
      const saved = mergeContent(clone(defaults), r.data);
      original.current = clone(saved);
      if (r.draft) {
        setData(mergeContent(clone(defaults), r.draft));
        setDirty(true);
        notify("Restored your unsaved changes from earlier");
      } else setData(saved);
      setMeta({ updatedAt: r.updatedAt, updatedBy: r.updatedBy });
    }).catch((e) => notify(e.message, true));
  }, [page.key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Live preview: push unsaved edits as a draft shortly after typing stops, then refresh the preview.
  const queueDraft = (next: Obj) => {
    clearTimeout(draftTimer.current);
    draftTimer.current = setTimeout(async () => {
      setSyncing(true);
      try { await api(`/admin/content/${page.key}/draft`, { method: "PUT", body: { data: next } }); setVersion((v) => v + 1); }
      catch { /* preview only — ignore */ }
      finally { setSyncing(false); }
    }, 700);
  };
  useEffect(() => () => clearTimeout(draftTimer.current), []);

  const setSection = (sk: string, v: Obj) => {
    setData((d) => { const next = { ...d!, [sk]: v }; queueDraft(next); return next; });
    setDirty(true);
  };

  const discard = async () => {
    clearTimeout(draftTimer.current);
    setData(clone(original.current!)); setDirty(false);
    await api(`/admin/content/${page.key}/draft`, { method: "DELETE" }).catch(() => {});
    setVersion((v) => v + 1);
  };

  const save = async () => {
    if (!data) return;
    clearTimeout(draftTimer.current);
    setBusy(true);
    try {
      const r = await api<Saved>(`/admin/content/${page.key}`, { method: "PUT", body: { data } });
      original.current = clone(data);
      setMeta({ updatedAt: r.updatedAt, updatedBy: r.updatedBy });
      setDirty(false);
      setVersion((v) => v + 1);
      notify(page.path ? "Saved — the page is live" : "Saved — updated across the site");
    } catch (e) { notify((e as Error).message, true); }
    finally { setBusy(false); }
  };

  if (!data) return <p style={{ color: "#6b6b6b" }}>Loading…</p>;

  return (
    <>
      <PageHead title={page.title} sub={meta.updatedAt ? `Last saved ${ago(meta.updatedAt)}${meta.updatedBy ? ` by ${meta.updatedBy}` : ""}` : "Showing the original content — not edited yet."}>
        <Link href="/admin/content" className="b">All pages</Link>
        {!showPreview && <button className="b" onClick={() => togglePreview(true)}>Show live preview</button>}
        {dirty && <button className="b" onClick={discard}>Discard changes</button>}
        <button className="b y" onClick={save} disabled={busy || !dirty}>{busy ? "Saving…" : dirty ? "Save & publish" : "Saved"}</button>
      </PageHead>
      <p className="sub" style={{ color: "#6b6b6b", marginTop: -12, marginBottom: 20 }}>{page.description}</p>

      <div className={`ce-split ${showPreview ? "with-preview" : ""}`}>
        <div className="ce-main">
          {page.sections.map((s) => (
            <details key={s.key} className="card ce-sec" open={page.sections.length <= 3}>
              <summary><h2>{s.title}</h2><span className="m">{s.fields.length} field{s.fields.length === 1 ? "" : "s"}</span></summary>
              <div className="ce-body">
                {s.hint && <p className="hint">{s.hint}</p>}
                <Fields fields={s.fields} value={(data[s.key] as Obj) ?? {}} onChange={(v) => setSection(s.key, v)} idPrefix={s.key} />
              </div>
            </details>
          ))}
        </div>
        {showPreview && (
          <aside className="ce-preview">
            <LivePreview
              path={previewPath} version={version}
              status={syncing ? "Updating preview…" : dirty ? "Previewing unsaved changes — visitors still see the saved version" : "Showing the live page"}
              paths={page.key === "site" ? PREVIEW_PATHS : undefined} onPathChange={setPreviewPath}
              onClose={() => togglePreview(false)}
            />
          </aside>
        )}
      </div>
      {dirty && (
        <div className="ce-bar">
          <span>Unsaved changes — shown in the preview only</span>
          <button className="b" onClick={discard}>Discard</button>
          <button className="b y" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save & publish"}</button>
        </div>
      )}
    </>
  );
}

function Fields({ fields, value, onChange, idPrefix }: { fields: Field[]; value: Obj; onChange: (v: Obj) => void; idPrefix: string }) {
  return (
    <div className="ce-fields">
      {fields.map((f) => (
        <FieldInput key={f.key} field={f} id={`${idPrefix}-${f.key}`} value={value[f.key]} onChange={(v) => onChange({ ...value, [f.key]: v })} />
      ))}
    </div>
  );
}

function FieldInput({ field: f, value, onChange, id }: { field: Field; value: unknown; onChange: (v: unknown) => void; id: string }) {
  const str = typeof value === "string" ? value : "";
  const wide = ["textarea", "markdown", "images", "list", "hours", "image", "file"].includes(f.type);
  return (
    <div className={`fld ${wide ? "wide" : ""}`}>
      {f.type !== "list" && <label htmlFor={id}>{f.label}</label>}
      {f.type === "text" && <input id={id} type="text" value={str} onChange={(e) => onChange(e.target.value)} />}
      {f.type === "url" && <input id={id} type="text" value={str} placeholder="/page or https://…" onChange={(e) => onChange(e.target.value)} />}
      {f.type === "date" && (
        <div className="row"><input id={id} type="date" value={str} onChange={(e) => onChange(e.target.value)} style={{ maxWidth: 220 }} />
          {str && <button type="button" className="b sm" onClick={() => onChange("")}>Clear</button>}</div>
      )}
      {f.type === "textarea" && <textarea id={id} rows={Math.min(10, Math.max(3, Math.ceil(str.length / 90)))} value={str} onChange={(e) => onChange(e.target.value)} />}
      {f.type === "markdown" && <textarea id={id} className="code" style={{ minHeight: 160 }} rows={Math.min(18, Math.max(5, str.split("\n").length + 1))} value={str} onChange={(e) => onChange(e.target.value)} />}
      {f.type === "image" && <SingleImage value={str} onChange={onChange} />}
      {f.type === "images" && <ImageList value={Array.isArray(value) ? (value as string[]) : []} onChange={(v) => onChange(f.max ? v.slice(0, f.max) : v)} />}
      {f.type === "file" && <FileInput value={str} onChange={onChange} accept={f.accept} />}
      {f.type === "hours" && <HoursInput value={value as Week} onChange={onChange} />}
      {f.type === "list" && <ListInput field={f} value={Array.isArray(value) ? (value as Obj[]) : []} onChange={onChange} id={id} />}
      {f.hint && <span className="hint">{f.hint}</span>}
    </div>
  );
}

function ListInput({ field, value, onChange, id }: { field: Extract<Field, { type: "list" }>; value: Obj[]; onChange: (v: Obj[]) => void; id: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const set = (i: number, v: Obj) => onChange(value.map((x, k) => (k === i ? v : x)));
  const move = (i: number, d: number) => {
    const j = i + d; if (j < 0 || j >= value.length) return;
    const v = [...value]; [v[i], v[j]] = [v[j], v[i]]; onChange(v); setOpen(open === i ? j : open);
  };
  const single = field.fields.length === 1 && field.fields[0].type === "text";
  const name = field.itemLabel || "Item";
  return (
    <div className="ce-list">
      <div className="lab">{field.label} <span className="m">({value.length}{field.max ? ` of max ${field.max}` : ""})</span></div>
      {value.map((item, i) => {
        const title = String(item[field.titleKey || field.fields[0].key] || `${name} ${i + 1}`);
        return (
          <div className="ce-item" key={i}>
            {single ? (
              <div className="ce-item-h">
                <input type="text" aria-label={`${name} ${i + 1}`} value={String(item[field.fields[0].key] ?? "")} onChange={(e) => set(i, { ...item, [field.fields[0].key]: e.target.value })} />
                <Ctl i={i} n={value.length} move={move} remove={() => onChange(value.filter((_, k) => k !== i))} name={name} />
              </div>
            ) : (
              <>
                <div className="ce-item-h">
                  <button type="button" className="ce-toggle" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                    <span className="caret">{open === i ? "▾" : "▸"}</span>{title}
                  </button>
                  <Ctl i={i} n={value.length} move={move} remove={() => { if (confirm(`Remove “${title}”?`)) onChange(value.filter((_, k) => k !== i)); }} name={name} />
                </div>
                {open === i && <div className="ce-item-b"><Fields fields={field.fields} value={item} onChange={(v) => set(i, v)} idPrefix={`${id}-${i}`} /></div>}
              </>
            )}
          </div>
        );
      })}
      {(!field.max || value.length < field.max) && (
        <button type="button" className="b sm" onClick={() => { onChange([...value, emptyFor(field.fields)]); setOpen(value.length); }}>+ Add {name.toLowerCase()}</button>
      )}
    </div>
  );
}

function Ctl({ i, n, move, remove, name }: { i: number; n: number; move: (i: number, d: number) => void; remove: () => void; name: string }) {
  return (
    <span className="ce-ctl">
      <button type="button" className="b sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${name} up`}>↑</button>
      <button type="button" className="b sm" onClick={() => move(i, 1)} disabled={i === n - 1} aria-label={`Move ${name} down`}>↓</button>
      <button type="button" className="b sm danger" onClick={remove} aria-label={`Remove ${name}`}>✕</button>
    </span>
  );
}

function HoursInput({ value, onChange }: { value: Week; onChange: (v: Week) => void }) {
  const week: Week = Array.isArray(value) && value.length === 7 ? value : DAYS.map(() => ({ closed: true, open: "", close: "" }));
  const set = (i: number, patch: Partial<Week[number]>) => onChange(week.map((d, k) => (k === i ? { ...d, ...patch } : d)));
  return (
    <div className="ce-hours">
      {DAYS.map((day, i) => {
        const d = week[i];
        return (
          <div className="ce-day" key={day}>
            <b>{day}</b>
            <Toggle checked={!d.closed} onChange={(on) => set(i, on ? { closed: false, open: d.open || "09:00", close: d.close || "17:00" } : { closed: true })} label={d.closed ? "Closed" : "Open"} />
            {!d.closed && <>
              <input type="time" aria-label={`${day} opens`} value={d.open} onChange={(e) => set(i, { open: e.target.value })} />
              <span>to</span>
              <input type="time" aria-label={`${day} closes`} value={d.close} onChange={(e) => set(i, { close: e.target.value })} />
            </>}
          </div>
        );
      })}
      <div className="hint">Shown on the site as: {hourRows(week).map(([a, b]) => `${a} ${b}`).join(" · ")}</div>
    </div>
  );
}

function FileInput({ value, onChange, accept }: { value: string; onChange: (v: string) => void; accept?: string }) {
  const { notify } = useAdmin();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const name = value ? decodeURIComponent(value.split("/").pop() || value) : "";
  return (
    <div className="row">
      {value ? <a className="b sm" href={value} target="_blank" rel="noopener">📄 {name.length > 40 ? name.slice(0, 37) + "…" : name}</a> : <span className="m">No file</span>}
      <button type="button" className="b sm" disabled={busy} onClick={() => input.current?.click()}>{busy ? "Uploading…" : value ? "Replace" : "Upload PDF"}</button>
      {value && <button type="button" className="b sm danger" onClick={() => onChange("")}>Remove</button>}
      <input ref={input} type="file" accept={accept} hidden onChange={async (e) => {
        const f = e.target.files?.[0]; if (!f) return;
        setBusy(true);
        try { const [u] = await uploadImages([f]); onChange(u); notify("File uploaded — remember to save"); }
        catch (err) { notify((err as Error).message, true); }
        finally { setBusy(false); e.target.value = ""; }
      }} />
    </div>
  );
}
