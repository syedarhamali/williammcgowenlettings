// Admin API — every route here requires a signed-in user.
import { Router } from "express";
import bcrypt from "bcryptjs";
import multer from "multer";
import path from "node:path";
import crypto from "node:crypto";
import { User, Property, Post, Enquiry, Subscriber, Content } from "../models.js";
import { ah, requireAuth, HttpError, uniqueSlug, isEmail, oid, cleanProperty, cleanPost } from "../lib.js";
import { put } from "@vercel/blob";
import { UPLOAD_DIR, USE_BLOB } from "../paths.js";

const r = Router();
r.use(requireAuth);

const found = (doc) => { if (!doc) throw new HttpError(404, "Not found"); return doc; };
const PROP_REF = { path: "property", select: "title slug" };

/* ---------- Dashboard ---------- */
r.get("/stats", ah(async (_req, res) => {
  const [properties, available, unpublished, posts, drafts, newEnquiries, subscribers, recent] = await Promise.all([
    Property.countDocuments(),
    Property.countDocuments({ published: true, status: "available" }),
    Property.countDocuments({ published: false }),
    Post.countDocuments({ published: true }),
    Post.countDocuments({ published: false }),
    Enquiry.countDocuments({ status: "new" }),
    Subscriber.countDocuments(),
    Enquiry.find().sort({ createdAt: -1 }).limit(5).populate(PROP_REF),
  ]);
  res.json({ properties, available, unpublished, posts, drafts, newEnquiries, subscribers, recent });
}));

/* ---------- Properties ---------- */
r.get("/properties", ah(async (_req, res) => {
  const [rows, counts] = await Promise.all([
    Property.find().sort({ sortOrder: 1, createdAt: -1 }),
    Enquiry.aggregate([{ $match: { property: { $ne: null } } }, { $group: { _id: "$property", n: { $sum: 1 } } }]),
  ]);
  const byId = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  res.json(rows.map((p) => ({ ...p.toJSON(), _count: { enquiries: byId[p.id] || 0 } })));
}));

r.get("/properties/:id", ah(async (req, res) => {
  res.json(found(await Property.findById(oid(req.params.id))));
}));

r.post("/properties", ah(async (req, res) => {
  const data = cleanProperty(req.body);
  data.slug = await uniqueSlug(Property, req.body.slug || data.title);
  res.status(201).json(await Property.create(data));
}));

r.put("/properties/:id", ah(async (req, res) => {
  const id = oid(req.params.id);
  const data = cleanProperty(req.body);
  if (req.body.slug) data.slug = await uniqueSlug(Property, req.body.slug, id);
  res.json(found(await Property.findByIdAndUpdate(id, data, { new: true, runValidators: true })));
}));

// Quick toggles from the list view: { published }, { status }, { featured }
r.patch("/properties/:id", ah(async (req, res) => {
  const data = {};
  if ("published" in req.body) data.published = !!req.body.published;
  if ("featured" in req.body) data.featured = !!req.body.featured;
  if (req.body.status === "let" || req.body.status === "available") data.status = req.body.status;
  res.json(found(await Property.findByIdAndUpdate(oid(req.params.id), data, { new: true })));
}));

r.delete("/properties/:id", ah(async (req, res) => {
  const id = oid(req.params.id);
  found(await Property.findByIdAndDelete(id));
  await Enquiry.updateMany({ property: id }, { property: null }); // keep the enquiries, drop the link
  res.json({ ok: true });
}));

/* ---------- Blog posts ---------- */
r.get("/posts", ah(async (_req, res) => {
  res.json(await Post.find().sort({ updatedAt: -1 }));
}));

r.get("/posts/:id", ah(async (req, res) => {
  res.json(found(await Post.findById(oid(req.params.id))));
}));

const withPublishDate = (data, prev) => {
  if (data.published && !data.publishedAt && !prev?.publishedAt) data.publishedAt = new Date();
  return data;
};

r.post("/posts", ah(async (req, res) => {
  const data = withPublishDate(cleanPost(req.body));
  data.slug = await uniqueSlug(Post, req.body.slug || data.title);
  res.status(201).json(await Post.create(data));
}));

r.put("/posts/:id", ah(async (req, res) => {
  const id = oid(req.params.id);
  const prev = found(await Post.findById(id));
  const data = withPublishDate(cleanPost(req.body), prev);
  if (req.body.slug) data.slug = await uniqueSlug(Post, req.body.slug, id);
  res.json(await Post.findByIdAndUpdate(id, data, { new: true, runValidators: true }));
}));

r.patch("/posts/:id", ah(async (req, res) => {
  const id = oid(req.params.id);
  const prev = found(await Post.findById(id));
  const data = withPublishDate({ published: !!req.body.published }, prev);
  res.json(await Post.findByIdAndUpdate(id, data, { new: true }));
}));

r.delete("/posts/:id", ah(async (req, res) => {
  found(await Post.findByIdAndDelete(oid(req.params.id)));
  res.json({ ok: true });
}));

/* ---------- Enquiries ---------- */
r.get("/enquiries", ah(async (req, res) => {
  const status = typeof req.query.status === "string" ? req.query.status : undefined;
  const rows = await Enquiry.find(status ? { status } : { status: { $ne: "archived" } })
    .sort({ createdAt: -1 }).populate(PROP_REF);
  res.json(rows);
}));

r.patch("/enquiries/:id", ah(async (req, res) => {
  const status = ["new", "read", "archived"].includes(req.body.status) ? req.body.status : "read";
  res.json(found(await Enquiry.findByIdAndUpdate(oid(req.params.id), { status }, { new: true })));
}));

r.delete("/enquiries/:id", ah(async (req, res) => {
  found(await Enquiry.findByIdAndDelete(oid(req.params.id)));
  res.json({ ok: true });
}));

/* ---------- Subscribers ---------- */
r.get("/subscribers", ah(async (req, res) => {
  const rows = await Subscriber.find().sort({ createdAt: -1 });
  if (req.query.format === "csv") {
    res.type("text/csv").attachment("subscribers.csv");
    return res.send("email,subscribed_at\n" + rows.map((s) => `${s.email},${s.createdAt.toISOString()}`).join("\n"));
  }
  res.json(rows);
}));

r.delete("/subscribers/:id", ah(async (req, res) => {
  found(await Subscriber.findByIdAndDelete(oid(req.params.id)));
  res.json({ ok: true });
}));

/* ---------- Users ---------- */
r.get("/users", ah(async (_req, res) => {
  res.json(await User.find().sort({ createdAt: 1 }));
}));

r.post("/users", ah(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const name = String(req.body.name || "").trim() || email;
  const password = String(req.body.password || "");
  if (!isEmail(email)) throw new HttpError(400, "Enter a valid email");
  if (password.length < 10) throw new HttpError(400, "Password must be at least 10 characters");
  if (await User.exists({ email })) throw new HttpError(409, "That email already has an account");
  const u = await User.create({ email, name, passwordHash: await bcrypt.hash(password, 12) });
  res.status(201).json({ id: u.id, email: u.email, name: u.name, createdAt: u.createdAt });
}));

r.delete("/users/:id", ah(async (req, res) => {
  const id = oid(req.params.id);
  if (id === req.user.sub) throw new HttpError(400, "You can't delete your own account");
  found(await User.findByIdAndDelete(id));
  res.json({ ok: true });
}));

r.post("/password", ah(async (req, res) => {
  const user = await User.findById(oid(req.user.sub)).select("+passwordHash");
  if (!user || !(await bcrypt.compare(String(req.body.current || ""), user.passwordHash)))
    throw new HttpError(400, "Current password is incorrect");
  const next = String(req.body.next || "");
  if (next.length < 10) throw new HttpError(400, "New password must be at least 10 characters");
  user.passwordHash = await bcrypt.hash(next, 12);
  await user.save();
  res.json({ ok: true });
}));

/* ---------- Website content ---------- */
const contentKey = (k) => {
  if (!/^[a-z][a-z0-9-]{0,40}$/.test(k)) throw new HttpError(400, "Bad content key");
  return k;
};
r.get("/content/:key", ah(async (req, res) => {
  const row = await Content.findOne({ key: contentKey(req.params.key) }).lean();
  res.json({ key: req.params.key, data: row?.data ?? {}, draft: row?.draft ?? null, draftAt: row?.draftAt ?? null, updatedAt: row?.updatedAt ?? null, updatedBy: row?.updatedBy ?? null });
}));

// Live preview: store unsaved edits as a draft (visible only to signed-in admins).
r.put("/content/:key/draft", ah(async (req, res) => {
  const data = req.body?.data;
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new HttpError(400, "Content must be an object");
  await Content.updateOne({ key: contentKey(req.params.key) }, { draft: data, draftAt: new Date() }, { upsert: true });
  res.json({ ok: true });
}));
r.delete("/content/:key/draft", ah(async (req, res) => {
  await Content.updateOne({ key: contentKey(req.params.key) }, { draft: null, draftAt: null });
  res.json({ ok: true });
}));
r.put("/content/:key", ah(async (req, res) => {
  const data = req.body?.data;
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new HttpError(400, "Content must be an object");
  const row = await Content.findOneAndUpdate(
    { key: contentKey(req.params.key) },
    { data, updatedBy: req.user.email, draft: null, draftAt: null },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean();
  res.json({ key: row.key, data: row.data, updatedAt: row.updatedAt, updatedBy: row.updatedBy });
}));

/* ---------- Image uploads ---------- */
// Local dev: saved to backend/uploads. Production (BLOB_READ_WRITE_TOKEN set): Vercel Blob.
// Vercel limits request bodies to 4.5 MB, so the admin uploads one photo per request.
const ALLOWED = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif", "image/avif": ".avif", "application/pdf": ".pdf" };
const fileName = (file) => {
  const base = path.parse(file.originalname).name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "image";
  return `${base}-${crypto.randomBytes(4).toString("hex")}${ALLOWED[file.mimetype]}`;
};
const upload = multer({
  storage: USE_BLOB
    ? multer.memoryStorage()
    : multer.diskStorage({ destination: UPLOAD_DIR, filename: (_req, file, cb) => cb(null, fileName(file)) }),
  limits: { fileSize: 4 * 1024 * 1024, files: 20 },
  fileFilter: (_req, file, cb) => cb(ALLOWED[file.mimetype] ? null : new HttpError(400, "Only images (JPG, PNG, WebP, GIF, AVIF) or PDF files"), !!ALLOWED[file.mimetype]),
});

r.post("/uploads", upload.array("files", 20), ah(async (req, res) => {
  const files = req.files || [];
  if (!USE_BLOB) return res.status(201).json({ urls: files.map((f) => `/uploads/${f.filename}`) });
  const urls = await Promise.all(files.map(async (f) =>
    (await put(`uploads/${fileName(f)}`, f.buffer, { access: "public", contentType: f.mimetype })).url));
  res.status(201).json({ urls });
}));

export default r;
