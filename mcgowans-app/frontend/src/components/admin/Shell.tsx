"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { api } from "@/lib/admin";
import type { User } from "@/lib/types";

type Ctx = { user: User; notify: (m: string, err?: boolean) => void; refreshCounts: () => void };
const AdminCtx = createContext<Ctx>(null as unknown as Ctx);
export const useAdmin = () => useContext(AdminCtx);

const NAV: [string, string, string][] = [
  ["/admin", "Dashboard", "▦"],
  ["/admin/content", "Website content", "▤"],
  ["/admin/properties", "Properties", "⌂"],
  ["/admin/posts", "Journal", "✎"],
  ["/admin/enquiries", "Enquiries", "✉"],
  ["/admin/subscribers", "Subscribers", "☰"],
  ["/admin/settings", "Settings", "⚙"],
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try { return typeof window !== "undefined" && localStorage.getItem("mg_sidebar") === "collapsed"; } catch { return false; }
  });
  const toggleCollapsed = () => setCollapsed((c) => {
    try { localStorage.setItem("mg_sidebar", c ? "open" : "collapsed"); } catch {}
    return !c;
  });
  const [newEnq, setNewEnq] = useState(0);
  const [toast, setToast] = useState<{ m: string; err?: boolean } | null>(null);
  const tt = useRef<ReturnType<typeof setTimeout>>(undefined);

  const notify = useCallback((m: string, err?: boolean) => {
    setToast({ m, err }); clearTimeout(tt.current);
    tt.current = setTimeout(() => setToast(null), 3200);
  }, []);
  const refreshCounts = useCallback(() => {
    api<{ newEnquiries: number }>("/admin/stats").then((s) => setNewEnq(s.newEnquiries)).catch(() => {});
  }, []);

  useEffect(() => { api<User>("/auth/me").then(setUser).catch(() => {}); refreshCounts(); }, [refreshCounts]);

  if (!user) return <div className="adm" style={{ display: "grid", placeItems: "center" }}><p style={{ color: "#6b6b6b" }}>Loading…</p></div>;

  const active = (h: string) => (h === "/admin" ? path === "/admin" : path.startsWith(h));
  return (
    <AdminCtx.Provider value={{ user, notify, refreshCounts }}>
      <div className={`adm ${collapsed ? "collapsed" : ""}`}>
        <aside className={`adm-side ${open ? "open" : ""}`}>
          <div className="brand-row">
            <Link href="/admin" className="brand" title="Dashboard"><img src="/img/mcgowans-logo.png" alt="McGowans" /><span className="t">Admin</span></Link>
          </div>
          {NAV.map(([h, t, i]) => (
            <Link key={h} href={h} className={active(h) ? "on" : ""} onClick={() => setOpen(false)} title={collapsed ? t : undefined}>
              <span className="ic" aria-hidden>{i}</span><span className="t">{t}</span>
              {h === "/admin/enquiries" && newEnq > 0 && <span className="pill">{newEnq}</span>}
            </Link>
          ))}
          <div className="sep" />
          <a href="/" target="_blank" rel="noopener" title={collapsed ? "View website" : undefined}><span className="ic" aria-hidden>↗</span><span className="t">View website</span></a>
          <button className="navbtn" title={collapsed ? "Sign out" : undefined} onClick={async () => { await api("/auth/logout", { method: "POST" }).catch(() => {}); router.replace("/admin/login"); }}>
            <span className="ic" aria-hidden>⎋</span><span className="t">Sign out</span>
          </button>
          <div className="who t">Signed in as<br />{user.email}</div>
          <button className="navbtn collapse-btn" onClick={toggleCollapsed} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            <span className="ic" aria-hidden>{collapsed ? "»" : "«"}</span><span className="t">Collapse sidebar</span>
          </button>
        </aside>
        <div className="adm-main">
          <button className="b sm adm-burger" style={{ marginBottom: 14 }} onClick={() => setOpen(true)} aria-label="Open menu">☰ Menu</button>
          {children}
        </div>
        {open && <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.4)", zIndex: 70 }} />}
        {toast && <div className={`adm-toast ${toast.err ? "err" : ""}`} role="status">{toast.m}</div>}
      </div>
    </AdminCtx.Provider>
  );
}

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="adm-top">
      <div><h1>{title}</h1>{sub && <div className="sub">{sub}</div>}</div>
      {children && <div className="row">{children}</div>}
    </div>
  );
}

export function Toggle({ checked, onChange, label, name }: { checked?: boolean; onChange?: (v: boolean) => void; label?: string; name?: string }) {
  return (
    <label className="toggle">
      <input type="checkbox" name={name} checked={onChange ? !!checked : undefined} defaultChecked={onChange ? undefined : checked}
        onChange={onChange ? (e) => onChange(e.target.checked) : undefined} />
      <i />{label}
    </label>
  );
}
