"use client";
/* eslint-disable @next/next/no-img-element */
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/admin";
import { loadRecaptcha, recaptchaToken } from "@/lib/recaptcha";
import { RecaptchaNote } from "@/components/Forms";

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <div className="adm login">
      <aside className="login-art" aria-hidden="true">
        <img className="bg" src="/img/london/city-skyline.webp" alt="" />
        <img className="logo" src="/img/mcgowans-logo.png" alt="" />
        <div>
          <blockquote>Helping you find a home <em>with purpose</em></blockquote>
          <small>Lettings across North West London</small>
        </div>
      </aside>
      <div className="login-pane">
      <form className="box" onFocus={() => { loadRecaptcha()?.catch(() => {}); }} onSubmit={async (e) => {
        e.preventDefault();
        const v = Object.fromEntries(new FormData(e.currentTarget));
        setBusy(true); setErr("");
        try {
          await api("/auth/login", { body: { ...v, recaptchaToken: await recaptchaToken("login") } });
          router.replace(next && next.startsWith("/admin") ? next : "/admin");
        } catch (e) { setErr((e as Error).message); setBusy(false); }
      }}>
        <img className="mlogo" src="/img/mcgowans-logo.png" alt="McGowans" />
        <span className="kick">McGowans admin</span>
        <h1>Welcome back</h1>
        <p className="s">Sign in to manage properties, journal posts and enquiries.</p>
        {err && <div className="alert err" role="alert">{err}</div>}
        <div className="fld"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" required autoFocus /></div>
        <div className="fld"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div>
        <button className="b pri" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <Link href="/" className="back">← Back to website</Link>
        <RecaptchaNote />
      </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
