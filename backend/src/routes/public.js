// Public, unauthenticated API used by the website.
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { Property, Post, Enquiry, Subscriber, Content } from "../models.js";
import { ah, isEmail, HttpError, isPreview } from "../lib.js";
import { requireRecaptcha, recaptchaEnabled } from "../recaptcha.js";

const r = Router();
const formLimit = rateLimit({ windowMs: 10 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false });

const s = (v) => (typeof v === "string" ? v : undefined); // ignore arrays / objects in query strings
const POST_LIST_FIELDS = "slug title excerpt coverImage author tags publishedAt";
const livePosts = () => ({ published: true, publishedAt: { $lte: new Date() } });

/* ---------- Properties ---------- */
r.get("/properties", ah(async (req, res) => {
  const { area, type, beds, status, max, sort, featured, limit } = req.query;
  const q = { published: true };
  if (s(area)) q.area = s(area);
  if (s(type)) q.type = s(type);
  if (s(status)) q.status = s(status);
  if (s(beds)) q.beds = { $gte: +beds || 0 };
  if (s(max)) q.price = { $lte: +max || 0 };
  if (featured === "true") q.featured = true;

  const order =
    sort === "low" ? { price: 1 } :
    sort === "high" ? { price: -1 } :
    { status: 1, featured: -1, sortOrder: 1, createdAt: -1 }; // "available" sorts before "let"

  let cur = Property.find(q).sort(order);
  if (s(limit)) cur = cur.limit(Math.min(+limit || 0, 100));
  res.json(await cur);
}));

r.get("/properties/:slug", ah(async (req, res) => {
  const p = await Property.findOne({ slug: req.params.slug, ...(isPreview(req) ? {} : { published: true }) });
  if (!p) throw new HttpError(404, "Property not found");
  // Similar: same area first, available before let
  const others = await Property.find({ published: true, _id: { $ne: p._id } }).sort({ status: 1, sortOrder: 1 });
  others.sort((a, b) => (b.area === p.area) - (a.area === p.area));
  res.json({ ...p.toJSON(), similar: others.slice(0, 3) });
}));

/* ---------- Blog ---------- */
r.get("/posts", ah(async (req, res) => {
  const q = livePosts();
  if (s(req.query.tag)) q.tags = s(req.query.tag);
  const rows = await Post.find(q).sort({ publishedAt: -1 }).limit(Math.min(+req.query.limit || 50, 100)).select(POST_LIST_FIELDS);
  res.json(rows);
}));

r.get("/posts/:slug", ah(async (req, res) => {
  const p = await Post.findOne({ ...(isPreview(req) ? {} : livePosts()), slug: req.params.slug });
  if (!p) throw new HttpError(404, "Post not found");
  const more = await Post.find({ ...livePosts(), _id: { $ne: p._id } }).sort({ publishedAt: -1 }).limit(3).select(POST_LIST_FIELDS);
  res.json({ ...p.toJSON(), more });
}));

/* ---------- Spam protection status (for the admin) ---------- */
r.get("/recaptcha", (_req, res) => res.json({ enabled: recaptchaEnabled() }));

/* ---------- Editable page content ---------- */
// Returns the saved content for one or more keys: /api/content?keys=site,home
r.get("/content", ah(async (req, res) => {
  const keys = String(req.query.keys || "").split(",").map((k) => k.trim()).filter((k) => /^[a-z][a-z0-9-]{0,40}$/.test(k)).slice(0, 10);
  const rows = keys.length ? await Content.find({ key: { $in: keys } }).lean() : [];
  const preview = isPreview(req); // signed-in admin's live preview sees unsaved drafts
  if (preview) res.set("Cache-Control", "no-store");
  res.json(Object.fromEntries(keys.map((k) => {
    const row = rows.find((r) => r.key === k);
    return [k, (preview && row?.draft) || row?.data || {}];
  })));
}));

/* ---------- Forms ---------- */
r.post("/enquiries", formLimit, requireRecaptcha("enquiry"), ah(async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // honeypot
  const name = String(b.name || "").trim().slice(0, 120);
  const email = String(b.email || "").trim().slice(0, 200);
  if (!name) throw new HttpError(400, "Please enter your name");
  if (!isEmail(email)) throw new HttpError(400, "Please enter a valid email address");
  const property = s(b.propertySlug) ? await Property.findOne({ slug: b.propertySlug }).select("_id") : null;
  await Enquiry.create({
    name, email,
    phone: String(b.phone || "").trim().slice(0, 30) || null,
    kind: property ? "property" : "contact",
    enquirerType: String(b.type || "").slice(0, 30) || null,
    message: String(b.message || "").trim().slice(0, 2000),
    viewingDate: String(b.date || "").slice(0, 10) || null,
    property: property?._id ?? null,
  });
  res.status(201).json({ ok: true });
}));

r.post("/subscribers", formLimit, requireRecaptcha("subscribe"), ah(async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  if (!isEmail(email)) throw new HttpError(400, "Please enter a valid email address");
  await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
  res.status(201).json({ ok: true });
}));

export default r;
