"use client";
// Google reCAPTCHA v3 (invisible). The script is only loaded once someone
// starts filling in a form, so visitors who just browse never contact Google.
// Disabled (returns no token) when NEXT_PUBLIC_RECAPTCHA_SITE_KEY isn't set.

type Grecaptcha = { ready: (cb: () => void) => void; execute: (key: string, o: { action: string }) => Promise<string> };
declare global { interface Window { grecaptcha?: Grecaptcha } }

export const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";

let loading: Promise<Grecaptcha> | null = null;

/** Load the reCAPTCHA script (once). Safe to call on focus to warm it up. */
export function loadRecaptcha(): Promise<Grecaptcha> | null {
  if (!RECAPTCHA_SITE_KEY || typeof window === "undefined") return null;
  if (loading) return loading;
  loading = new Promise<Grecaptcha>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(RECAPTCHA_SITE_KEY)}`;
    s.async = true;
    s.onload = () => window.grecaptcha!.ready(() => resolve(window.grecaptcha!));
    s.onerror = () => { loading = null; reject(new Error("Couldn't load the spam check — please check your connection and try again.")); };
    document.head.appendChild(s);
  });
  return loading;
}

/** Get a token for `action`, or undefined when reCAPTCHA is turned off. */
export async function recaptchaToken(action: string): Promise<string | undefined> {
  const g = loadRecaptcha();
  if (!g) return undefined;
  return (await g).execute(RECAPTCHA_SITE_KEY, { action });
}
