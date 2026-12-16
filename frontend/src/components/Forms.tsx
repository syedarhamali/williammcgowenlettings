"use client";
// Enquiry, contact and newsletter forms — validate like the prototype, then
// post to the Node.js API.
import Link from "next/link";
import { useState } from "react";
import { useToast } from "./Chrome";
import { loadRecaptcha, recaptchaToken, RECAPTCHA_SITE_KEY } from "@/lib/recaptcha";

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const phoneOk = (v: string) => !v || /^[0-9 +()-]{10,16}$/.test(v);

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong — please call us instead.");
}

type Field = { name: string; label: string; type?: string; required?: boolean; err?: string; full?: boolean };

function useEnquiry(success: string, extra: Record<string, string> = {}) {
  const toast = useToast();
  const [bad, setBad] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    const v = Object.fromEntries(new FormData(f)) as Record<string, string>;
    const b: Record<string, boolean> = {};
    for (const el of Array.from(f.elements) as HTMLInputElement[]) {
      if (!el.name) continue;
      const val = (el.value || "").trim();
      if ((el.required && !val) || (el.type === "email" && val && !emailOk(val)) || (el.type === "tel" && !phoneOk(val))) b[el.name] = true;
    }
    setBad(b);
    if (Object.keys(b).length) { (f.querySelector(`[name="${Object.keys(b)[0]}"]`) as HTMLElement)?.focus(); return; }
    setBusy(true); setError("");
    try {
      await post("/api/enquiries", { ...v, ...extra, recaptchaToken: await recaptchaToken("enquiry") });
      setDone(true); toast(success); f.reset();
    } catch (err) {
      setError((err as Error).message);
    } finally { setBusy(false); }
  };
  const clear = (e: React.FormEvent) => {
    const n = (e.target as HTMLInputElement).name;
    if (bad[n]) setBad({ ...bad, [n]: false });
  };
  return { bad, busy, done, error, onSubmit, clear };
}

function F({ f, bad, children }: { f: Field; bad: boolean; children?: React.ReactNode }) {
  return (
    <div className={`fl ${f.full ? "full" : ""} ${bad ? "bad" : ""}`}>
      <label htmlFor={`f-${f.name}`}>{f.label} {f.required && <i>*</i>}</label>
      {children ?? <input id={`f-${f.name}`} name={f.name} type={f.type || "text"} required={f.required} />}
      {f.err && <span className="err">{f.err}</span>}
    </div>
  );
}

function Message({ initial = "", rows = 3 }: { initial?: string; rows?: number }) {
  const [n, setN] = useState(initial.length);
  return (
    <div className="fl full">
      <label htmlFor="f-message">Message</label>
      <textarea id="f-message" name="message" maxLength={500} rows={rows} defaultValue={initial} onChange={(e) => setN(e.target.value.length)} />
      <span className={`counter ${n >= 500 ? "max" : ""}`}>{n} / 500</span>
    </div>
  );
}

/** Start loading reCAPTCHA as soon as someone focuses a form field. */
const warm = () => { loadRecaptcha()?.catch(() => {}); };

/** Google's required notice (the floating badge is hidden in CSS). */
export const RecaptchaNote = () => RECAPTCHA_SITE_KEY ? (
  <p className="form-note recaptcha-note">
    Protected by reCAPTCHA — Google&apos;s <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Privacy Policy</a> and{" "}
    <a href="https://policies.google.com/terms" target="_blank" rel="noopener">Terms of Service</a> apply.
  </p>
) : null;

const Honeypot = () => (
  <div className="fl" aria-hidden="true"><input className="hp" name="website" tabIndex={-1} autoComplete="off" /></div>
);

/* ---------- Property enquiry (sidebar on the property page) ---------- */
export function PropertyEnquiry({ slug, title, fullAddress, isLet }: { slug: string; title: string; fullAddress: string; isLet: boolean }) {
  const s = useEnquiry(`Thanks — we'll contact you about ${title} within 24 hours.`, { propertySlug: slug });
  const today = new Date().toISOString().slice(0, 10);
  return (
    <form noValidate onSubmit={s.onSubmit} onInput={s.clear} onFocus={warm} style={{ display: "grid", gap: 22 }}>
      <Honeypot />
      <F f={{ name: "name", label: "Full name", required: true, err: "Please enter your name" }} bad={!!s.bad.name} />
      <F f={{ name: "email", label: "Email address", type: "email", required: true, err: "Please enter a valid email" }} bad={!!s.bad.email} />
      <F f={{ name: "phone", label: "Phone number", type: "tel", err: "Please enter a valid phone number" }} bad={!!s.bad.phone} />
      {!isLet && (
        <F f={{ name: "date", label: "Preferred viewing date" }} bad={false}>
          <input id="f-date" type="date" name="date" min={today} />
        </F>
      )}
      <Message initial={`I'm interested in ${fullAddress}.`} />
      <button className="btn block" type="submit" style={{ marginTop: 8 }} disabled={s.busy}>{s.busy ? "Sending…" : "Send inquiry"}</button>
      <p className="form-note">We&apos;ll use your details to respond to your enquiry. See our <Link href="/privacy-policy">Privacy Policy</Link>.</p>
      <RecaptchaNote />
      {s.error && <div className="form-err">{s.error}</div>}
      <div className={`ok-msg ${s.done ? "show" : ""}`}>Thank you! Your enquiry about {title} has been received.</div>
    </form>
  );
}

/* ---------- Contact page ---------- */
export function ContactForm({ defaultType, kicker = "Let's connect", title = "Send us a message", success = "Thank you! Your message has been sent — we respond within 24 hours." }: { defaultType?: string; kicker?: string; title?: string; success?: string }) {
  const s = useEnquiry(success);
  return (
    <form noValidate onSubmit={s.onSubmit} onInput={s.clear} onFocus={warm}>
      <div><span className="kicker">{kicker}</span><h2 style={{ marginTop: 10 }}>{title}</h2></div>
      <Honeypot />
      <div className="fgrid">
        <F f={{ name: "name", label: "Full name", required: true, err: "Please enter your name" }} bad={!!s.bad.name} />
        <F f={{ name: "email", label: "Email address", type: "email", required: true, err: "Please enter a valid email address" }} bad={!!s.bad.email} />
        <F f={{ name: "phone", label: "Phone number", type: "tel", err: "Please enter a valid phone number" }} bad={!!s.bad.phone} />
        <F f={{ name: "type", label: "I am a…" }} bad={false}>
          <select id="f-type" name="type" defaultValue={defaultType || "tenant"}>
            <option value="tenant">Tenant looking for a home</option>
            <option value="landlord">Landlord</option>
            <option value="council">Council / housing association</option>
            <option value="resident">Current resident (maintenance)</option>
            <option value="other">Other</option>
          </select>
        </F>
        <Message rows={4} />
      </div>
      <button className="btn solid" type="submit" style={{ marginTop: 12 }} disabled={s.busy}>{s.busy ? "Sending…" : "Submit"}</button>
      <p className="form-note">We&apos;ll use your details to respond to your enquiry. See our <Link href="/privacy-policy">Privacy Policy</Link>.</p>
      <RecaptchaNote />
      {s.error && <div className="form-err">{s.error}</div>}
      <div className={`ok-msg ${s.done ? "show" : ""}`}>{success}</div>
    </form>
  );
}

/* ---------- Newsletter ---------- */
export function Newsletter() {
  const toast = useToast();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form noValidate onFocus={warm} onSubmit={async (e) => {
      e.preventDefault();
      const input = e.currentTarget.querySelector("input")!;
      const email = input.value.trim();
      if (!emailOk(email)) { setMsg("Please enter a valid email address."); input.focus(); return; }
      setBusy(true);
      try { await post("/api/subscribers", { email, recaptchaToken: await recaptchaToken("subscribe") }); setMsg("You're subscribed — thank you!"); input.value = ""; toast("Subscribed to new property alerts."); }
      catch (err) { setMsg((err as Error).message); }
      finally { setBusy(false); }
    }}>
      <input type="email" placeholder="Your email address" aria-label="Email address" required />
      <button className="btn" type="submit" disabled={busy}>Subscribe</button>
      <div className="msg" aria-live="polite">{msg}</div>
      <p className="form-note">You can unsubscribe at any time. See our <Link href="/privacy-policy">Privacy Policy</Link>.</p>
      <RecaptchaNote />
    </form>
  );
}
