// MongoDB models (Mongoose). Every document serialises with a string `id`
// instead of `_id`, and without `__v`.
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const toJSON = {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
};
const opts = { timestamps: true, toJSON, toObject: toJSON };

export const fmtGBP = (n) => "£" + Number(n).toLocaleString("en-GB");

/* ---------- Admin users ---------- */
const userSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
}, opts);
export const User = model("User", userSchema);

/* ---------- Properties (rooms, flats, houses) ---------- */
const propertySchema = new Schema({
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true, trim: true },
  fullAddress: { type: String, default: "" },
  area: { type: String, default: "", index: true }, // e.g. NW10
  type: { type: String, enum: ["room", "flat", "house"], default: "room", index: true },
  typeLabel: { type: String, default: "" },
  price: { type: Number, default: 0, min: 0 }, // pcm, GBP
  priceLabel: { type: String, default: null }, // optional override, e.g. "~£1,000"
  billsIncluded: { type: Boolean, default: false },
  status: { type: String, enum: ["available", "let"], default: "available", index: true },
  published: { type: Boolean, default: false, index: true },
  featured: { type: Boolean, default: false },
  beds: { type: Number, default: 1, min: 0 },
  baths: { type: Number, default: null },
  parking: { type: String, default: null },
  images: { type: [String], default: [] },
  description: { type: String, default: "" }, // paragraphs separated by blank lines
  features: { type: [String], default: [] },
  mapQuery: { type: String, default: "" },
  sortOrder: { type: Number, default: 0 },
}, opts);
propertySchema.virtual("paragraphs").get(function () {
  return (this.description || "").split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean);
});
propertySchema.virtual("priceDisplay").get(function () {
  return this.priceLabel || fmtGBP(this.price);
});
export const Property = model("Property", propertySchema);

/* ---------- Blog posts ---------- */
const postSchema = new Schema({
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true, trim: true },
  excerpt: { type: String, default: "" },
  content: { type: String, default: "" }, // Markdown
  coverImage: { type: String, default: null },
  author: { type: String, default: "McGowans" },
  tags: { type: [String], default: [], index: true },
  published: { type: Boolean, default: false },
  publishedAt: { type: Date, default: null },
}, opts);
postSchema.index({ published: 1, publishedAt: -1 });
export const Post = model("Post", postSchema);

/* ---------- Enquiries ---------- */
const enquirySchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, default: null },
  kind: { type: String, enum: ["contact", "property"], default: "contact" },
  enquirerType: { type: String, default: null }, // tenant | landlord | council | resident | other
  message: { type: String, default: "" },
  viewingDate: { type: String, default: null },
  property: { type: Schema.Types.ObjectId, ref: "Property", default: null },
  status: { type: String, enum: ["new", "read", "archived"], default: "new", index: true },
}, opts);
export const Enquiry = model("Enquiry", enquirySchema);

/* ---------- Newsletter subscribers ---------- */
const subscriberSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
}, opts);
export const Subscriber = model("Subscriber", subscriberSchema);

/* ---------- Editable website content ----------
   One document per page ("home", "about", …) plus "site" for shared settings
   (phone, address, opening hours, footer). The shape of `data` is defined by
   the frontend (src/lib/content.ts), which also holds the defaults. */
const contentSchema = new Schema({
  key: { type: String, required: true, unique: true, match: /^[a-z][a-z0-9-]{0,40}$/ },
  data: { type: Schema.Types.Mixed, default: {} },
  updatedBy: { type: String, default: null },
  // Unsaved edits from the admin editor, shown only in the admin's live preview.
  draft: { type: Schema.Types.Mixed, default: null },
  draftAt: { type: Date, default: null },
}, { ...opts, minimize: false });
export const Content = model("Content", contentSchema);

/* ---------- Connection ---------- */
let connecting = null;
/** Connect once and reuse the connection (important on serverless, where the module stays warm between requests). */
export function connectDB() {
  if (connecting) return connecting;
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/mcgowans";
  mongoose.set("strictQuery", true);
  connecting = (async () => {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 10 });
    await Promise.all([User, Property, Post, Enquiry, Subscriber, Content].map((m) => m.createIndexes()));
    return mongoose.connection;
  })().catch((e) => { connecting = null; throw e; });
  return connecting;
}
