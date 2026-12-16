import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Store uploaded photos in Vercel Blob when a Blob token is configured (always on Vercel). */
export const USE_BLOB = !!process.env.BLOB_READ_WRITE_TOKEN;

export const UPLOAD_DIR = process.env.UPLOAD_DIR ? path.resolve(process.env.UPLOAD_DIR) : path.join(ROOT, "uploads");
if (!USE_BLOB) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
