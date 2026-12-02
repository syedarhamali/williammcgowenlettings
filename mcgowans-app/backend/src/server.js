import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import multer from "multer";
import mongoose from "mongoose";
import { connectDB } from "./models.js";
import { UPLOAD_DIR } from "./paths.js";
import publicRoutes from "./routes/public.js";
import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

// CORS — only needed if the browser calls the API directly (the Next.js app
// normally proxies /api and /uploads, so requests are same-origin).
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

app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "30d", immutable: true, fallthrough: false }));
app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", publicRoutes);
app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) return res.status(400).json({ error: err.code === "LIMIT_FILE_SIZE" ? "Image is larger than 8 MB" : err.message });
  if (err.code === 11000) return res.status(409).json({ error: "That already exists" });
  if (err.name === "ValidationError" || err.name === "CastError") return res.status(400).json({ error: err.message });
  if (err.status === 404 && err.expose) return res.status(404).end();
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? "Something went wrong" : err.message });
});

const port = +process.env.PORT || 4000;
let server;
connectDB()
  .then((db) => {
    console.log(`Connected to MongoDB (${db.name})`);
    server = app.listen(port, () => console.log(`McGowans API listening on http://localhost:${port}`));
    server.on("error", async (e) => {
      if (e.code === "EADDRINUSE") {
        console.error(`Port ${port} is already in use — another copy of the API is probably running.\n` +
          `Stop it (find it with: lsof -iTCP:${port} -sTCP:LISTEN) or set PORT in backend/.env.`);
      } else console.error(e);
      await mongoose.disconnect();
      process.exit(1);
    });
  })
  .catch((e) => {
    console.error(`Could not connect to MongoDB — is it running and is MONGODB_URI right?\n${e.message}`);
    process.exit(1);
  });
const stop = async () => { server?.close(); await mongoose.disconnect(); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
