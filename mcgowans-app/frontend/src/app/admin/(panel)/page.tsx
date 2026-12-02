"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, ago } from "@/lib/admin";
import { PageHead, useAdmin } from "@/components/admin/Shell";
import type { Enquiry } from "@/lib/types";

type Stats = { properties: number; available: number; unpublished: number; posts: number; drafts: number; newEnquiries: number; subscribers: number; recent: Enquiry[] };

export default function Dashboard() {
  const { user } = useAdmin();
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => { api<Stats>("/admin/stats").then(setS).catch(() => {}); }, []);

  return (
    <>
      <PageHead title={`Welcome back${user.name && user.name !== "Admin" ? ", " + user.name.split(" ")[0] : ""}`} sub="Here's what's happening on the website.">
        <Link href="/admin/properties/new" className="b y">+ Add property</Link>
        <Link href="/admin/posts/new" className="b pri">+ Write post</Link>
      </PageHead>

      <div className="stats">
        <Link href="/admin/properties" className="card stat"><b>{s?.available ?? "–"}</b><span>Available to let</span><small>{s ? `${s.properties} total · ${s.unpublished} unpublished` : ""}</small></Link>
        <Link href="/admin/enquiries" className="card stat"><b>{s?.newEnquiries ?? "–"}</b><span>New enquiries</span><small>Awaiting a reply</small></Link>
        <Link href="/admin/posts" className="card stat"><b>{s?.posts ?? "–"}</b><span>Published posts</span><small>{s ? `${s.drafts} draft${s.drafts === 1 ? "" : "s"}` : ""}</small></Link>
        <Link href="/admin/subscribers" className="card stat"><b>{s?.subscribers ?? "–"}</b><span>Subscribers</span><small>New-property alerts</small></Link>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 20px 0" }}>
          <h2 style={{ margin: 0 }}>Latest enquiries</h2>
          <Link href="/admin/enquiries" className="b sm">View all</Link>
        </div>
        {!s ? <div className="empty-st">Loading…</div> : s.recent.length === 0 ? (
          <div className="empty-st"><h3>No enquiries yet</h3>Messages from the contact and property forms will appear here.</div>
        ) : (
          <div className="tbl-wrap" style={{ marginTop: 10 }}>
            <table className="tbl">
              <tbody>
                {s.recent.map((e) => (
                  <tr key={e.id}>
                    <td><b>{e.name}</b><div className="m">{e.email}</div></td>
                    <td className="m">{e.property ? `Re: ${e.property.title}` : e.enquirerType ? `Contact · ${e.enquirerType}` : "Contact form"}</td>
                    <td>{e.status === "new" ? <span className="chip yellow">New</span> : <span className="chip grey">{e.status}</span>}</td>
                    <td className="m" style={{ textAlign: "right" }}>{ago(e.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
