"use client";
import { useState } from "react";

const read = () => {
  try { return localStorage.getItem("mg_preview_hidden") !== "1" && innerWidth > 1100; } catch { return false; }
};

/**
 * Whether the side-by-side preview is shown (remembered per browser; off on narrow screens).
 * Admin editors only render in the browser (after sign-in is checked), so reading storage up front is safe.
 */
export function usePreviewPanel(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(() => (typeof window === "undefined" ? false : read()));
  const set = (v: boolean) => { setOn(v); try { localStorage.setItem("mg_preview_hidden", v ? "0" : "1"); } catch {} };
  return [on, set];
}
