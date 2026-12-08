"use client";
/* eslint-disable @next/next/no-img-element */
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/admin";
import { loadRecaptcha, recaptchaToken } from "@/lib/recaptcha";
import { RecaptchaNote } from "@/components/Forms";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="li-ic"><path d={d} /></svg>
);
const MAIL = "M4 6h16v12H4z M4 7l8 6 8-6";
const LOCK = "M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3";
const EYE = "M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z M12 9.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6z";
const EYE_OFF = "M3 3l18 18 M10.6 6.1A10 10 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3.3 3.9 M6.6 6.7C3.9 8.4 2 12 2 12s3.6 6.5 10 6.5c1.6 0 3-.4 4.2-1 M9.9 9.9a2.8 2.8 0 0 0 4.2 4.2";

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);

  const capsCheck = (e: React.KeyboardEvent<HTMLInputElement>) => setCaps(e.getModifierState?.("CapsLock") ?? false);

  return (
    <div className="adm login">
      <aside className="login-art" aria-hidden="true">
        <img className="bg" src="/img/london/city-skyline.webp" alt="" />
        <img className="logo" src="/img/mcgowans-logo.png" alt="" />
        <div className="login-quote">
          <span className="chip-y">Admin panel</span>
          <blockquote>Helping you find a home <em>with purpose</em></blockquote>
          <ul>
            <li>Publish rooms, flats and houses</li>
            <li>Edit every page with a live preview</li>
            <li>Reply to enquiries in one place</li>
          </ul>
        </div>
      </aside>

      <div className="login-pane">
        <form className="box" noValidate={false} onFocus={() => { loadRecaptcha()?.catch(() => {}); }} onSubmit={async (e) => {
          e.preventDefault();
          const v = Object.fromEntries(new FormData(e.currentTarget));
          setBusy(true); setErr("");
          try {
            await api("/auth/login", { body: { ...v, recaptchaToken: await recaptchaToken("login") } });
            router.replace(next && next.startsWith("/admin") ? next : "/admin");
          } catch (e) { setErr((e as Error).message); setBusy(false); }
        }}>
          <img className="mlogo" src="/img/mcgowans-logo.png" alt="McGowans" />
          <div>
            <h1>Welcome back</h1>
            <p className="s">Sign in to the McGowans admin.</p>
          </div>

          {err && <div className="alert err" role="alert">{err}</div>}

          <div className="li-fld">
            <label htmlFor="email">Email address</label>
            <div className="li-input">
              <Icon d={MAIL} />
              <input id="email" name="email" type="email" autoComplete="username" placeholder="you@williammcgowanlettings.com" required autoFocus />
            </div>
          </div>

          <div className="li-fld">
            <label htmlFor="password">Password</label>
            <div className="li-input">
              <Icon d={LOCK} />
              <input id="password" name="password" type={show ? "text" : "password"} autoComplete="current-password" placeholder="Your password" required
                onKeyUp={capsCheck} onKeyDown={capsCheck} />
              <button type="button" className="li-eye" onClick={() => setShow((s) => !s)}
                aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} title={show ? "Hide password" : "Show password"}>
                <Icon d={show ? EYE_OFF : EYE} />
              </button>
            </div>
            {caps && <span className="li-caps">Caps Lock is on</span>}
          </div>

          <button className="li-submit" type="submit" disabled={busy}>
            {busy ? <><span className="spin" aria-hidden /> Signing in…</> : "Sign in"}
          </button>

          <div className="li-foot">
            <Link href="/" className="back">← Back to website</Link>
            <span>Forgot your password? Contact your website administrator.</span>
          </div>
          <RecaptchaNote />
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
