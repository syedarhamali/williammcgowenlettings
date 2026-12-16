"use client";
// Header, drawer, footer, toast and scroll-reveal — the shared site chrome
// that site.js injected in the prototype.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { NAV } from "@/lib/site";
import { safeHref, telOf, type SiteContent } from "@/lib/content";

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
export function Header({ site }: { site: SiteContent }) {
  const { phone, email, addressShort } = site.contact;
  const tel = telOf(phone);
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
        <span className="hide">{addressShort}</span>
        <span><a href={tel}>Call us now · {phone}</a></span>
        <span className="hide"><a href={`mailto:${email}`}>{email}</a></span>
      </div></div>
      <header id="hdr" className={fixed ? "fixed" : ""}><div className="wrap bar">
        <nav className="side">{NAV.slice(0, 2).map(link)}</nav>
        <Link href="/" className="logo" aria-label="McGowans home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/mcgowans-logo.png" alt="McGowans" />
        </Link>
        <nav className="side r">{NAV.slice(2).map(link)}<a href={tel} className="btn light sm">Call us now</a></nav>
        <button className="burger" aria-label="Open menu" onClick={() => setOpen(true)}><span /><span /><span /></button>
      </div></header>
      <div className={`drawer ${open ? "open" : ""}`} role="dialog" aria-label="Menu" aria-hidden={!open} inert={!open}>
        <button className="x" aria-label="Close menu" onClick={() => setOpen(false)}>×</button>
        {NAV.map(link)}
        <a href={tel} className="btn solid">Call {phone}</a>
      </div>
    </>
  );
}

/* ---------- Footer ---------- */
export function Footer({ site }: { site: SiteContent }) {
  const { phone, email, addressFull, facebook } = site.contact;
  const tel = telOf(phone);
  const address = addressFull.split("\n").map((l) => l.trim()).filter(Boolean);
  const partners = site.footer.partners.filter((p) => p.image);
  return (
    <>
      {partners.length > 0 && (
        <div className="partners"><div className="wrap">
          <span className="kicker">We are partners with</span>
          {partners.map((p, i) => {
            // eslint-disable-next-line @next/next/no-img-element
            const logo = <img src={p.image} alt={p.alt} title={p.alt} loading="lazy" />;
            return p.url
              ? <a key={i} href={safeHref(p.url)} target="_blank" rel="noopener noreferrer" aria-label={`${p.alt} (opens in a new tab)`}>{logo}</a>
              : <span key={i}>{logo}</span>;
          })}
        </div></div>
      )}
      <footer><div className="wrap">
        <div className="f-grid">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <Link href="/" className="logo"><img src="/img/mcgowans-logo.png" alt="McGowans" /></Link>
            <p>{site.footer.about}</p>
          </div>
          <div><h4>Pages</h4><ul>{NAV.map(([h, t]) => <li key={h}><Link href={h}>{t}</Link></li>)}<li><Link href="/tenant-fees">Tenant Fees</Link></li></ul></div>
          <div><h4>Services</h4><ul>{site.footer.services.filter((x) => x.text).map((x, i) => <li key={i}>{x.text}</li>)}</ul></div>
          <div><h4>Contact information</h4><ul>
            <li><span className="lbl" style={{ color: "rgba(255,255,255,.4)" }}>Email address</span><a href={`mailto:${email}`}>{email}</a></li>
            <li><span className="lbl" style={{ color: "rgba(255,255,255,.4)" }}>Our offices</span>{address.slice(address.length > 2 ? 1 : 0, 3).join(", ")}</li>
            <li><span className="lbl" style={{ color: "rgba(255,255,255,.4)" }}>Phone number</span><a href={tel}>{phone}</a></li>
            {facebook && <li><a href={facebook} target="_blank" rel="noopener">Facebook ↗</a></li>}
          </ul></div>
        </div>
        <div className="f-legal">
          <span>© {new Date().getFullYear()} {site.company.tradingAs || "McGowans"}. All rights reserved.</span>
          <span><Link href="/tenant-fees">Tenant Fees</Link> · <Link href="/privacy-policy">Privacy Policy</Link> · <Link href="/terms">Terms &amp; Conditions</Link></span>
        </div>
      </div></footer>
      <div className="mbook"><a href={tel}>Call us</a><Link href="/rentals">View rentals</Link></div>
    </>
  );
}
