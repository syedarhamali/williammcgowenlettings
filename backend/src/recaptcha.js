// Google reCAPTCHA v3 verification for public forms.
// Turned on by setting RECAPTCHA_SECRET_KEY (and NEXT_PUBLIC_RECAPTCHA_SITE_KEY
// on the frontend). Without a secret key, checks are skipped so the site keeps
// working; the honeypot field and rate limits still apply.
import { HttpError } from "./lib.js";

const VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify";
const DEFAULT_MIN = Number(process.env.RECAPTCHA_MIN_SCORE) || 0.5;

export const recaptchaEnabled = () => !!process.env.RECAPTCHA_SECRET_KEY;

/**
 * Express middleware: require a valid reCAPTCHA token for `action`.
 * The browser sends it as `recaptchaToken` in the JSON body.
 */
export function requireRecaptcha(action, minScore = DEFAULT_MIN) {
  return async (req, _res, next) => {
    const secret = process.env.RECAPTCHA_SECRET_KEY;
    if (!secret) return next();
    const token = String(req.body?.recaptchaToken || "");
    if (!token) return next(new HttpError(400, "Please refresh the page and try again — we couldn't run our spam check."));
    let result;
    try {
      const r = await fetch(VERIFY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret, response: token, remoteip: req.ip || "" }),
        signal: AbortSignal.timeout(5000),
      });
      result = await r.json();
    } catch (e) {
      // Google unreachable: don't block real enquiries (rate limits + honeypot still apply).
      console.error("reCAPTCHA verify failed, allowing request:", e.message);
      return next();
    }
    const ok = result.success && (!result.action || result.action === action) && (result.score ?? 1) >= minScore;
    if (!ok) {
      console.warn(`reCAPTCHA rejected ${action}: score=${result.score} action=${result.action} errors=${(result["error-codes"] || []).join(",")}`);
      return next(new HttpError(400, "Sorry, our spam check didn't let that through. Please try again, or call us instead."));
    }
    delete req.body.recaptchaToken;
    next();
  };
}
