"use client";
import { useEffect, useState } from "react";
import { api, ago } from "@/lib/admin";
import { PageHead, useAdmin } from "@/components/admin/Shell";
import type { Enquiry } from "@/lib/types";

const TYPE: Record<string, string> = { tenant: "Tenant", landlord: "Landlord", council: "Council / HA", resident: "Resident (maintenance)", other: "Other" };

export default function Enquiries() {
  const { notify, refreshCounts } = useAdmin();
  const [view, setView] = useState<"" | "new" | "archived">("");
  const [rows, setRows] = useState<Enquiry[] | null>(null);

  const load = () => api<Enquiry[]>(`/admin/enquiries${view ? `?status=${view}` : ""}`).then(setRows).catch((e) => notify(e.message, true));
  useEffect(() => { load(); }, [view]); // eslint-disable-line react-hooks/exhaustive-deps

  const setStatus = async (e: Enquiry, status: Enquiry["status"]) => {
    try {
      await api(`/admin/enquiries/${e.id}`, { method: "PATCH", body: { status } });
      notify(status === "archived" ? "Archived" : status === "read" ? "Marked as read" : "Marked as new");
      load(); refreshCounts();
    } catch (err) { notify((err as Error).message, true); }
  };
  const remove = async (e: Enquiry) => {
    if (!confirm(`Permanently delete the enquiry from ${e.name}? This can't be undone.`)) return;
    try { await api(`/admin/enquiries/${e.id}`, { method: "DELETE" }); notify("Enquiry deleted"); load(); refreshCounts(); }
    catch (err) { notify((err as Error).message, true); }
  };

  return (
    <>
      <PageHead title="Enquiries" sub="Messages from the contact page and property viewing forms." />
      <div className="tabs" style={{ marginBottom: 16 }}>
        {([["", "Inbox"], ["new", "New"], ["archived", "Archived"]] as const).map(([v, l]) => (
          <button key={v} className={view === v ? "on" : ""} onClick={() => { setRows(null); setView(v); }}>{l}</button>
        ))}
      </div>
      <div className="card">
        {!rows ? <div className="empty-st">Loading…</div> : rows.length === 0 ? (
          <div className="empty-st"><h3>Nothing here</h3>{view === "archived" ? "Archived enquiries will appear here." : "New enquiries from the website will appear here."}</div>
        ) : rows.map((e) => (
          <div key={e.id} className={`enq ${e.status === "new" ? "new" : ""}`}>
            <div className="hd">
              <b>{e.name}</b>
              {e.status === "new" && <span className="chip yellow">New</span>}
              {e.status === "archived" && <span className="chip grey">Archived</span>}
              {e.property ? <span className="chip dark">Re: {e.property.title}</span> : e.enquirerType && <span className="chip grey">{TYPE[e.enquirerType] ?? e.enquirerType}</span>}
              <span className="m" style={{ marginLeft: "auto" }} title={new Date(e.createdAt).toLocaleString("en-GB")}>{ago(e.createdAt)}</span>
            </div>
            <div className="m">
              <a href={`mailto:${e.email}${e.property ? `?subject=${encodeURIComponent("Re: " + e.property.title)}` : ""}`} style={{ textDecoration: "underline" }}>{e.email}</a>
              {e.phone && <> · <a href={`tel:${e.phone.replace(/\s/g, "")}`}>{e.phone}</a></>}
              {e.viewingDate && <> · Preferred viewing: <b>{new Date(e.viewingDate).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</b></>}
            </div>
            {e.message && <div className="msg">{e.message}</div>}
            <div className="row">
              <a className="b sm pri" href={`mailto:${e.email}`}>Reply by email</a>
              {e.status === "new" && <button className="b sm" onClick={() => setStatus(e, "read")}>Mark as read</button>}
              {e.status === "read" && <button className="b sm" onClick={() => setStatus(e, "new")}>Mark as new</button>}
              {e.status !== "archived" ? <button className="b sm" onClick={() => setStatus(e, "archived")}>Archive</button>
                : <button className="b sm" onClick={() => setStatus(e, "read")}>Restore</button>}
              <button className="b sm danger" onClick={() => remove(e)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
