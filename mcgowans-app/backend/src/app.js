// The Express app. Vercel loads this file directly (it exports the app);
// locally, server.js imports it and calls listen().
import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import multer from "multer";
import { connectDB } from "./models.js";
import { UPLOAD_DIR, USE_BLOB } from "./paths.js";
import publicRoutes from "./routes/public.js";
import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

// Security headers for API responses and uploaded files. The API only returns
// JSON, so it never needs to be framed or to load anything.
// Uploaded files (local dev) only get nosniff, so PDFs still open in the browser.
app.use((req, res, next) => {
  res.set({ "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin" });
  if (req.path.startsWith("/api")) {
    res.set({
      "X-Frame-Options": "DENY",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
      "Cross-Origin-Resource-Policy": "same-origin",
    });
  }
  next();
});

// CORS — only needed if the browser calls the API from another origin. On
// Vercel and in local dev the website and API share an origin.
const origins = (process.env.CORS_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
app.use((req, res, next) => {
  const o = req.get("origin");
  if (o && origins.includes(o)) {
    res.set({ "Access-Control-Allow-Origin": o, "Access-Control-Allow-Credentials": "true", Vary: "Origin",
      "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS" });
    if (req.method === "OPTIONS") return res.sendStatus(204);
  }
  next();
});

app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

// Photos saved on disk (local dev). On Vercel, photos live in Vercel Blob and
// are served from their own URLs.
if (!USE_BLOB) app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "30d", immutable: true, fallthrough: false }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));

// Connect to MongoDB before handling API requests. The connection is reused
// across requests (and across invocations of a warm serverless function).
app.use("/api", (_req, _res, next) => connectDB().then(() => next(), next));

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", publicRoutes);
app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) return res.status(400).json({ error: err.code === "LIMIT_FILE_SIZE" ? "Image is too large (max 4 MB)" : err.message });
  if (err.code === 11000) return res.status(409).json({ error: "That already exists" });
  if (err.name === "ValidationError" || err.name === "CastError") return res.status(400).json({ error: err.message });
  if (err.name === "MongooseServerSelectionError") { console.error(err); return res.status(503).json({ error: "Database unavailable — please try again shortly" }); }
  if (err.status === 404 && err.expose) return res.status(404).end();
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? "Something went wrong" : err.message });
});

export default app;
