"use client";
import { useEffect, useState } from "react";
import { api, ago } from "@/lib/admin";
import { PageHead, useAdmin } from "@/components/admin/Shell";
import type { User } from "@/lib/types";

export default function Settings() {
  const { user, notify } = useAdmin();
  const [users, setUsers] = useState<User[] | null>(null);
  const [pwErr, setPwErr] = useState("");
  const [uErr, setUErr] = useState("");
  const load = () => api<User[]>("/admin/users").then(setUsers).catch((e) => notify(e.message, true));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <PageHead title="Settings" sub="Your password and who can access the admin panel." />
      <div className="grid2">
        <form className="card pad" style={{ display: "grid", gap: 14, alignContent: "start" }} onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget; const v = Object.fromEntries(new FormData(f)) as Record<string, string>;
          setPwErr("");
          if (v.next !== v.confirm) { setPwErr("New passwords don't match."); return; }
          try { await api("/admin/password", { body: v }); notify("Password changed"); f.reset(); }
          catch (err) { setPwErr((err as Error).message); }
        }}>
          <h2 style={{ marginBottom: 0 }}>Change your password</h2>
          {pwErr && <div className="alert err">{pwErr}</div>}
          <div className="fld"><label htmlFor="cur">Current password</label><input id="cur" name="current" type="password" autoComplete="current-password" required /></div>
          <div className="fld"><label htmlFor="np">New password</label><input id="np" name="next" type="password" autoComplete="new-password" minLength={10} required /><span className="hint">At least 10 characters.</span></div>
          <div className="fld"><label htmlFor="cp">Confirm new password</label><input id="cp" name="confirm" type="password" autoComplete="new-password" required /></div>
          <div><button className="b pri" type="submit">Update password</button></div>
        </form>

        <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
          <div className="card">
            <h2 style={{ padding: "18px 20px 0" }}>Admin users</h2>
            <table className="tbl">
              <tbody>
                {(users ?? []).map((u) => (
                  <tr key={u.id}>
                    <td><b>{u.name}</b><div className="m">{u.email}</div></td>
                    <td className="m">{u.createdAt && `Added ${ago(u.createdAt)}`}</td>
                    <td style={{ textAlign: "right" }}>
                      {u.id === user.id ? <span className="chip grey">You</span> : (
                        <button className="b sm danger" onClick={async () => {
                          if (!confirm(`Remove admin access for ${u.email}?`)) return;
                          try { await api(`/admin/users/${u.id}`, { method: "DELETE" }); notify("User removed"); load(); }
                          catch (err) { notify((err as Error).message, true); }
                        }}>Remove</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form className="card pad" style={{ display: "grid", gap: 14 }} onSubmit={async (e) => {
            e.preventDefault();
            const f = e.currentTarget; setUErr("");
            try { await api("/admin/users", { body: Object.fromEntries(new FormData(f)) }); notify("Admin user added"); f.reset(); load(); }
            catch (err) { setUErr((err as Error).message); }
          }}>
            <h2 style={{ marginBottom: 0 }}>Add an admin user</h2>
            {uErr && <div className="alert err">{uErr}</div>}
            <div className="f2">
              <div className="fld"><label htmlFor="un">Name</label><input id="un" name="name" required /></div>
              <div className="fld"><label htmlFor="ue">Email</label><input id="ue" name="email" type="email" required /></div>
            </div>
            <div className="fld"><label htmlFor="up">Temporary password</label><input id="up" name="password" type="password" autoComplete="new-password" minLength={10} required /><span className="hint">Share it with them securely; they can change it here after signing in.</span></div>
            <div><button className="b pri" type="submit">Add user</button></div>
          </form>
        </div>
      </div>
    </>
  );
}
