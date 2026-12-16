"use client";
import { useEffect, useState } from "react";
import { api, ago } from "@/lib/admin";
import { PageHead, useAdmin } from "@/components/admin/Shell";
import type { Subscriber } from "@/lib/types";

export default function Subscribers() {
  const { notify } = useAdmin();
  const [rows, setRows] = useState<Subscriber[] | null>(null);
  const load = () => api<Subscriber[]>("/admin/subscribers").then(setRows).catch((e) => notify(e.message, true));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async (s: Subscriber) => {
    if (!confirm(`Remove ${s.email} from the list?`)) return;
    try { await api(`/admin/subscribers/${s.id}`, { method: "DELETE" }); notify("Subscriber removed"); load(); }
    catch (e) { notify((e as Error).message, true); }
  };

  return (
    <>
      <PageHead title="Subscribers" sub="People who signed up for new-property alerts on the About page.">
        <a className="b" href="/api/admin/subscribers?format=csv">Export CSV</a>
      </PageHead>
      <div className="card tbl-wrap">
        {!rows ? <div className="empty-st">Loading…</div> : rows.length === 0 ? (
          <div className="empty-st"><h3>No subscribers yet</h3>Sign-ups from the newsletter form will appear here.</div>
        ) : (
          <table className="tbl">
            <thead><tr><th>Email</th><th>Subscribed</th><th></th></tr></thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id}>
                  <td><a href={`mailto:${s.email}`}>{s.email}</a></td>
                  <td className="m">{ago(s.createdAt)}</td>
                  <td style={{ textAlign: "right" }}><button className="b sm danger" onClick={() => remove(s)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
