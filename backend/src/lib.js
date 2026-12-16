import mongoose from "mongoose";
import jwt from "jsonwebtoken";

export const COOKIE = "mg_session";
const SECRET = process.env.JWT_SECRET;
if (!SECRET || SECRET === "change-me") {
  console.warn("⚠  JWT_SECRET is not set to a strong value — set it in backend/.env");
}

/* ---------------- Auth ---------------- */
export const signSession = (user) =>
  jwt.sign({ sub: String(user._id ?? user.id), email: user.email, name: user.name }, SECRET, { expiresIn: "7d" });

export const cookieOpts = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 7 * 24 * 3600 * 1000,
};

/** The signed-in admin for this request, or null (never throws). */
export function optionalAuth(req) {
  const token = req.cookies?.[COOKIE] || req.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return null;
  try { return jwt.verify(token, SECRET); } catch { return null; }
}

/** True when a signed-in admin asked for preview (?preview=1): show drafts and unpublished items. */
export const isPreview = (req) => req.query.preview === "1" && !!optionalAuth(req);

export function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE] || req.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return res.status(401).json({ error: "Not signed in" });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Session expired" });
  }
}

/* ---------------- Helpers ---------------- */
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

/** Wrap async route handlers so thrown errors reach the error middleware. */
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** Validate a route's :id param as a MongoDB ObjectId. */
export const oid = (v) => {
  if (!mongoose.isValidObjectId(v)) throw new HttpError(404, "Not found");
  return v;
};

export const slugify = (s) =>
  String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "item";

/** Return a slug that isn't used by another document of `Model`. */
export async function uniqueSlug(Model, base, ignoreId) {
  const root = slugify(base);
  for (let i = 0; ; i++) {
    const slug = i ? `${root}-${i + 1}` : root;
    const hit = await Model.findOne({ slug }).select("_id").lean();
    if (!hit || String(hit._id) === String(ignoreId)) return slug;
  }
}

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim());
export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/* ---------------- Input cleaners (admin forms) ---------------- */
const str = (v, max = 500) => (v == null ? "" : String(v).trim().slice(0, max));
const optStr = (v, max) => { const s = str(v, max); return s || null; };
const int = (v, d = 0) => { const n = parseInt(v, 10); return Number.isFinite(n) ? n : d; };
const optInt = (v) => (v === "" || v == null ? null : int(v, null));
const bool = (v) => v === true || v === "true" || v === "on" || v === 1;
const strList = (v, max = 50) => (Array.isArray(v) ? v : typeof v === "string" ? v.split("\n") : [])
  .map((x) => String(x).trim().slice(0, 500)).filter(Boolean).slice(0, max);

export function cleanProperty(b) {
  const data = {
    title: str(b.title, 160),
    fullAddress: str(b.fullAddress, 240) || str(b.title, 160),
    area: str(b.area, 20).toUpperCase(),
    type: ["room", "flat", "house"].includes(b.type) ? b.type : "room",
    typeLabel: str(b.typeLabel, 80),
    price: Math.max(0, int(b.price)),
    priceLabel: optStr(b.priceLabel, 40),
    billsIncluded: bool(b.billsIncluded),
    status: b.status === "let" ? "let" : "available",
    published: bool(b.published),
    featured: bool(b.featured),
    beds: Math.max(0, int(b.beds, 1)),
    baths: optInt(b.baths),
    parking: optStr(b.parking, 60),
    images: strList(b.images, 40),
    description: str(b.description, 10000),
    features: strList(b.features),
    mapQuery: str(b.mapQuery, 240),
    sortOrder: int(b.sortOrder),
  };
  if (!data.title) throw new HttpError(400, "Title is required");
  if (!data.typeLabel) data.typeLabel = { room: "Room", flat: "Flat", house: "House" }[data.type];
  if (!data.mapQuery) data.mapQuery = data.fullAddress;
  return data;
}

export function cleanPost(b) {
  const data = {
    title: str(b.title, 200),
    excerpt: str(b.excerpt, 400),
    content: str(b.content, 100000),
    coverImage: optStr(b.coverImage, 500),
    author: str(b.author, 80) || "McGowans",
    tags: strList(typeof b.tags === "string" ? b.tags.split(",") : b.tags, 20),
    published: bool(b.published),
  };
  if (!data.title) throw new HttpError(400, "Title is required");
  if (b.publishedAt) {
    const d = new Date(b.publishedAt);
    if (!isNaN(d)) data.publishedAt = d;
  }
  return data;
}
