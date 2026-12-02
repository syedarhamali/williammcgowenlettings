"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { uploadImages } from "@/lib/admin";
import { useAdmin } from "./Shell";

/** Multi-image picker with upload, reorder and remove. First image is the cover. */
export function ImageList({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const { notify } = useAdmin();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try { const urls = await uploadImages(files); onChange([...value, ...urls]); notify(`${urls.length} image${urls.length === 1 ? "" : "s"} uploaded`); }
    catch (e) { notify((e as Error).message, true); }
    finally { setBusy(false); if (input.current) input.current.value = ""; }
  };
  const move = (i: number, d: number) => {
    const j = i + d; if (j < 0 || j >= value.length) return;
    const v = [...value]; [v[i], v[j]] = [v[j], v[i]]; onChange(v);
  };

  return (
    <div className="imgs">
      {value.map((src, i) => (
        <div className="it" key={src + i}>
          <img src={src} alt="" />
          {i === 0 && <span className="cv">Cover</span>}
          <div className="ctl">
            <span>
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move left">←</button>{" "}
              <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label="Move right">→</button>
            </span>
            <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Remove image">✕</button>
          </div>
        </div>
      ))}
      <div className={`drop ${over ? "over" : ""}`} role="button" tabIndex={0}
        onClick={() => input.current?.click()} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}>
        {busy ? "Uploading…" : <span>+ Add photos<br /><small>Drop or click · JPG, PNG, WebP · max 4 MB</small></span>}
      </div>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => add(e.target.files)} />
    </div>
  );
}

/** Single image (blog cover) — upload or paste a URL. */
export function SingleImage({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { notify } = useAdmin();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try { const [url] = await uploadImages([files[0]]); onChange(url); }
    catch (e) { notify((e as Error).message, true); }
    finally { setBusy(false); if (input.current) input.current.value = ""; }
  };
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {value ? (
        <div className="imgs" style={{ gridTemplateColumns: "1fr" }}>
          <div className="it" style={{ aspectRatio: "16/9" }}>
            <img src={value} alt="" />
            <div className="ctl" style={{ opacity: 1 }}>
              <button type="button" onClick={() => input.current?.click()} aria-label="Replace image" style={{ width: "auto", padding: "0 8px" }}>Replace</button>
              <button type="button" onClick={() => onChange("")} aria-label="Remove image">✕</button>
            </div>
          </div>
        </div>
      ) : (
        <div className="drop wide" role="button" tabIndex={0} onClick={() => input.current?.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
          onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); add(e.dataTransfer.files); }}>
          {busy ? "Uploading…" : "+ Upload cover image"}
        </div>
      )}
      <input type="text" placeholder="…or paste an image URL" value={value} onChange={(e) => onChange(e.target.value)} />
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => add(e.target.files)} />
    </div>
  );
}
