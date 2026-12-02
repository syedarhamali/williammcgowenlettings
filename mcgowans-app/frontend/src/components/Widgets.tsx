"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/* ---------- Home hero slider ---------- */
export function HeroSlider({ images, children }: { images: string[]; children: React.ReactNode }) {
  const [cur, setCur] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setCur((c) => (c + 1) % images.length), 6000);
    return () => clearInterval(t);
  }, [images.length, cur]);
  return (
    <section className="hero">
      {images.map((src, i) => (
        <div key={src} className={`slide ${i === cur ? "on" : ""}`}><img className="cover" src={src} alt="" /></div>
      ))}
      {children}
      <div className="dots">
        {images.map((_, i) => <button key={i} className={i === cur ? "on" : ""} aria-label={`Slide ${i + 1}`} onClick={() => setCur(i)} />)}
      </div>
    </section>
  );
}

/* ---------- Reviews slider ---------- */
export function Reviews({ items }: { items: { quote: string; cite: string }[] }) {
  const [cur, setCur] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setCur((c) => (c + 1) % items.length), 6000);
    return () => clearInterval(t);
  }, [items.length, cur]);
  return (
    <>
      <div className="reviews">
        {items.map((r, i) => (
          <div key={i} className={`rev ${i === cur ? "on" : ""}`}><blockquote>“{r.quote}”</blockquote><cite>{r.cite}</cite></div>
        ))}
      </div>
      <div className="rev-dots">
        {items.map((_, i) => <button key={i} className={i === cur ? "on" : ""} aria-label={`Review ${i + 1}`} onClick={() => setCur(i)} />)}
      </div>
    </>
  );
}

/* ---------- Office open / closed (UK time) ---------- */
export function OpenNow() {
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    const calc = () => {
      const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/London" }));
      const d = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
      setOpen((d >= 1 && d <= 5 && h >= 9 && h < 18) || (d === 6 && h >= 10 && h < 13));
    };
    const t = setTimeout(calc, 0);
    const iv = setInterval(calc, 60000);
    return () => { clearTimeout(t); clearInterval(iv); };
  }, []);
  if (open === null) return null;
  return (
    <div className={`open-now ${open ? "on" : ""}`}><i /><span>{open ? "Office open now" : "Office closed — call for emergencies"}</span></div>
  );
}

/* ---------- Property gallery + lightbox ---------- */
export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [i, setI] = useState(0);
  const [lb, setLb] = useState(false);
  const n = images.length;
  const show = (k: number) => setI(((k % n) + n) % n);
  const sx = useRef<number | null>(null);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setLb(false); return; }
      if ((e.target as HTMLElement).closest?.("input,textarea,select")) return;
      if (e.key === "ArrowLeft") setI((c) => (c - 1 + n) % n);
      if (e.key === "ArrowRight") setI((c) => (c + 1) % n);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [n]);

  if (!n) return <div className="gallery"><div className="g-main" style={{ cursor: "default" }} /></div>;
  return (
    <>
      <div className="gallery">
        <div className="g-main" onClick={() => setLb(true)}
          onTouchStart={(e) => (sx.current = e.touches[0].clientX)}
          onTouchEnd={(e) => { if (sx.current == null) return; const d = e.changedTouches[0].clientX - sx.current; if (Math.abs(d) > 40) show(i + (d < 0 ? 1 : -1)); sx.current = null; }}>
          <img src={images[i]} alt={title} />
          {n > 1 && <>
            <button className="g-nav g-prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); show(i - 1); }}>❮</button>
            <button className="g-nav g-next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); show(i + 1); }}>❯</button>
          </>}
          <span className="g-count">{i + 1} / {n}</span>
        </div>
        {n > 1 && (
          <div className="thumbs">
            {images.map((s, k) => (
              <button key={s + k} className={k === i ? "on" : ""} aria-label={`Photo ${k + 1}`} onClick={() => show(k)}>
                <img className="cover" src={s} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className={`lb ${lb ? "open" : ""}`} onClick={(e) => { if ((e.target as HTMLElement).tagName !== "IMG") setLb(false); }}>
        <button className="x" aria-label="Close">×</button>
        {lb && <img src={images[i]} alt="" />}
      </div>
    </>
  );
}

/* ---------- Rentals filters (drive the URL; the server re-renders the list) ---------- */
export function RentalFilters() {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const get = (k: string) => sp.get(k) ?? "";
  const set = (k: string, v: string) => {
    const q = new URLSearchParams(sp.toString());
    if (v) q.set(k, v); else q.delete(k);
    router.replace(q.size ? `${path}?${q}` : path, { scroll: false });
  };
  const sel = (k: string, label: string, opts: [string, string][]) => (
    <label><span className="lbl">{label}</span>
      <select value={get(k)} onChange={(e) => set(k, e.target.value)}>
        {opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  );
  return (
    <form className="toolbar" onSubmit={(e) => e.preventDefault()}>
      {sel("area", "Area", [["", "All areas"], ["NW10", "NW10"], ["NW2", "NW2"]])}
      {sel("type", "Type", [["", "Any type"], ["room", "Room"], ["flat", "Flat / apartment"], ["house", "House"]])}
      {sel("beds", "Bedrooms", [["", "Any"], ["1", "1+"], ["2", "2+"], ["3", "3+"]])}
      {sel("status", "Availability", [["", "All"], ["available", "Available"], ["let", "Let agreed"]])}
      {sel("sort", "Sort by", [["", "Featured"], ["low", "Price: low to high"], ["high", "Price: high to low"]])}
      <button type="button" className="btn" onClick={() => router.replace(path, { scroll: false })}>Reset</button>
    </form>
  );
}
