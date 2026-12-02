"use client";
// Header, drawer, footer, toast and scroll-reveal — the shared site chrome
// that site.js injected in the prototype.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { NAV, SITE } from "@/lib/site";

/* ---------- Toast ---------- */
const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [msg, setMsg] = useState("");
  const [show, setShow] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toast = useCallback((m: string) => {
    setMsg(m); setShow(true);
    clearTimeout(t.current);
    t.current = setTimeout(() => setShow(false), 3500);
  }, []);
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className={`toast ${show ? "show" : ""}`} role="status" aria-live="polite">{msg}</div>
    </ToastCtx.Provider>
  );
}

/* ---------- Scroll reveal + counters ---------- */
export function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target as HTMLElement;
      el.classList.add("in");
      el.querySelectorAll<HTMLElement>("[data-n]").forEach((c) => {
        const n = +c.dataset.n!, suf = c.dataset.suf || ""; let i = 0;
        const iv = setInterval(() => { i++; c.textContent = Math.round((n * i) / 40) + suf; if (i >= 40) clearInterval(iv); }, 35);
      });
      io.unobserve(el);
    }), { threshold: 0.1 });
    const scan = () => document.querySelectorAll(".rv:not(.in)").forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [pathname]);
  return null;
}

const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

/* ---------- Header ---------- */
export function Header() {
  const path = usePathname();
  const [fixed, setFixed] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setFixed(scrollY > 120);
    on(); addEventListener("scroll", on, { passive: true });
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => { removeEventListener("scroll", on); removeEventListener("keydown", esc); };
  }, []);
  const link = ([h, t]: [string, string]) => (
    <Link key={h} href={h} className={isActive(path, h) ? "active" : ""} onClick={() => setOpen(false)}>{t}</Link>
  );
  return (
    <>
      <div className="util"><div className="wrap">
        <span className="hide">{SITE.address}</span>
        <span><a href={SITE.tel}>Call us now · {SITE.phone}</a></span>
        <span className="hide"><a href={`mailto:${SITE.email}`}>{SITE.email}</a></span>
      </div></div>
      <header id="hdr" className={fixed ? "fixed" : ""}><div className="wrap bar">
        <nav className="side">{NAV.slice(0, 2).map(link)}</nav>
        <Link href="/" className="logo" aria-label="McGowans home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/mcgowans-logo.png" alt="McGowans" />
        </Link>
        <nav className="side r">{NAV.slice(2).map(link)}<a href={SITE.tel} className="btn light sm">Call us now</a></nav>
        <button className="burger" aria-label="Open menu" onClick={() => setOpen(true)}><span /><span /><span /></button>
      </div></header>
      <div className={`drawer ${open ? "open" : ""}`} role="dialog" aria-label="Menu" aria-hidden={!open} inert={!open}>
        <button className="x" aria-label="Close menu" onClick={() => setOpen(false)}>×</button>
        {NAV.map(link)}
        <a href={SITE.tel} className="btn solid">Call {SITE.phone}</a>
      </div>
    </>
  );
}

/* ---------- Footer ---------- */
export function Footer() {
  const toast = useToast();
  const soon = (e: React.MouseEvent) => { e.preventDefault(); toast("This page is coming soon."); };
  return (
    <>
      <div className="partners"><div className="wrap">
        <span className="kicker">We are partners with</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/nrla.png" alt="NRLA members" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/tpo.jpg" alt="The Property Ombudsman" />
      </div></div>
      <footer><div className="wrap">
        <div className="f-grid">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <Link href="/" className="logo"><img src="/img/mcgowans-logo.png" alt="McGowans" /></Link>
            <p>Real estate specialists in properties around North West London.</p>
          </div>
          <div><h4>Pages</h4><ul>{NAV.map(([h, t]) => <li key={h}><Link href={h}>{t}</Link></li>)}<li><Link href="/tenant-fees">Tenant Fees</Link></li></ul></div>
          <div><h4>Services</h4><ul><li>JWM HMO Holdings LLP</li><li>WMJH Ltd</li><li>O&apos;Dea Properties</li><li>William McGowan Property Investments LLP</li><li>McGowan Lettings</li></ul></div>
          <div><h4>Contact information</h4><ul>
            <li><span className="lbl" style={{ color: "rgba(255,255,255,.4)" }}>Email address</span><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><span className="lbl" style={{ color: "rgba(255,255,255,.4)" }}>Our offices</span>300 Neasden Lane, London NW10 0AD</li>
            <li><span className="lbl" style={{ color: "rgba(255,255,255,.4)" }}>Phone number</span><a href={SITE.tel}>{SITE.phone}</a></li>
            <li><a href={SITE.facebook} target="_blank" rel="noopener">Facebook ↗</a></li>
          </ul></div>
        </div>
        <div className="f-legal">
          <span>© {new Date().getFullYear()} McGowans. All rights reserved.</span>
          <span><Link href="/tenant-fees">Tenant Fees</Link> · <a href="#" onClick={soon}>Privacy Policy</a> · <a href="#" onClick={soon}>Terms &amp; Conditions</a></span>
        </div>
      </div></footer>
      <div className="mbook"><a href={SITE.tel}>Call us</a><Link href="/rentals">View rentals</Link></div>
    </>
  );
}
