"use client";
// Side-by-side preview of a public page inside the admin. The page is shown at
// real device width and scaled to fit the panel, and reloads (keeping its
// scroll position) whenever `version` changes.
import { useEffect, useRef, useState } from "react";

const DEVICES = { desktop: 1280, tablet: 820, phone: 390 } as const;
type Device = keyof typeof DEVICES;

/** While an editor is open, ask the site to show this admin's unsaved drafts and unpublished items. */
export function usePreviewCookie() {
  useEffect(() => {
    document.cookie = "mg_preview=1; path=/; max-age=7200; samesite=lax";
    return () => { document.cookie = "mg_preview=; path=/; max-age=0; samesite=lax"; };
  }, []);
}

export function LivePreview({ path, version, status, paths, onPathChange, onClose }: {
  path: string | null; version: number; status?: string;
  paths?: { label: string; path: string }[]; onPathChange?: (p: string) => void; onClose?: () => void;
}) {
  const [device, setDevice] = useState<Device>(() => {
    try { return (localStorage.getItem("mg_preview_device") as Device) || "desktop"; } catch { return "desktop"; }
  });
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const scroll = useRef(0);
  const [scale, setScale] = useState(0.5);
  const [loading, setLoading] = useState(true);
  const width = DEVICES[device];

  useEffect(() => { try { localStorage.setItem("mg_preview_device", device); } catch {} }, [device]);

  // Fit the device width into the panel.
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, (el.clientWidth - 2) / width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  // Reload when the content version changes, remembering where we were scrolled to.
  useEffect(() => {
    const w = frame.current?.contentWindow;
    if (!w || !path) return;
    try { scroll.current = w.scrollY; } catch {}
    setLoading(true);
    try { w.location.reload(); } catch {}
  }, [version]); // eslint-disable-line react-hooks/exhaustive-deps

  const onLoad = () => {
    setLoading(false);
    const w = frame.current?.contentWindow;
    try {
      if (!w) return;
      w.document.documentElement.style.setProperty("scroll-behavior", "auto");
      // show scroll-reveal content straight away inside the preview
      w.document.querySelectorAll(".rv").forEach((e) => e.classList.add("in"));
      w.scrollTo(0, scroll.current);
    } catch {}
  };

  return (
    <div className="lp">
      <div className="lp-bar">
        {paths && paths.length > 1 && onPathChange ? (
          <select value={path ?? ""} onChange={(e) => { scroll.current = 0; onPathChange(e.target.value); }} aria-label="Page to preview">
            {paths.map((p) => <option key={p.path} value={p.path}>{p.label}</option>)}
          </select>
        ) : <span className="lp-path">{path ?? "Save to see a preview"}</span>}
        <div className="lp-dev" role="group" aria-label="Preview size">
          {(Object.keys(DEVICES) as Device[]).map((d) => (
            <button key={d} type="button" className={d === device ? "on" : ""} onClick={() => setDevice(d)} title={`${d} (${DEVICES[d]}px)`}>
              {d === "desktop" ? "🖥" : d === "tablet" ? "▭" : "📱"}<span>{d}</span>
            </button>
          ))}
        </div>
        <button type="button" className="b sm" onClick={() => { try { frame.current?.contentWindow?.location.reload(); } catch {} }} title="Refresh preview">↻</button>
        {path && <a className="b sm" href={path} target="_blank" rel="noopener" title="Open in a new tab">↗</a>}
        {onClose && <button type="button" className="b sm" onClick={onClose} title="Hide preview">✕</button>}
      </div>
      <div className="lp-status">{loading ? "Loading preview…" : status || "Live preview — only you can see unsaved changes"}</div>
      <div className="lp-box" ref={box}>
        {path ? (
          <div className="lp-scale" style={{ width, height: `calc((100% ) / ${scale})`, transform: `scale(${scale})` }}>
            <iframe ref={frame} src={path} title="Live preview" onLoad={onLoad} style={{ width, height: "100%" }} />
          </div>
        ) : <div className="empty-st">Save this item once to see its page here.</div>}
      </div>
    </div>
  );
}
