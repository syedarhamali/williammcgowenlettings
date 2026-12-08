import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { User } from "../models.js";
import { ah, signSession, cookieOpts, COOKIE, requireAuth, HttpError } from "../lib.js";

const r = Router();
const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false,
  message: { error: "Too many attempts — try again in 15 minutes" } });

// No reCAPTCHA here on purpose: staff whose browser blocks Google would be locked out.
// Sign-in is protected by the attempt limit above and strong passwords.
r.post("/login", loginLimit, ah(async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw new HttpError(401, "Incorrect email or password");
  res.cookie(COOKIE, signSession(user), cookieOpts);
  res.json({ id: user.id, email: user.email, name: user.name });
}));

r.post("/logout", (req, res) => {
  res.clearCookie(COOKIE, { ...cookieOpts, maxAge: undefined });
  res.json({ ok: true });
});

r.get("/me", requireAuth, (req, res) => res.json({ id: req.user.sub, email: req.user.email, name: req.user.name }));

export default r;
