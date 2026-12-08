"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, ago } from "@/lib/admin";
import { PAGES } from "@/lib/content";
import { PageHead } from "@/components/admin/Shell";

export default function ContentIndex() {
  const [saved, setSaved] = useState<Record<string, string | null>>({});
  useEffect(() => {
    Promise.all(PAGES.map((p) => api<{ updatedAt: string | null }>(`/admin/content/${p.key}`).then((r) => [p.key, r.updatedAt] as const).catch(() => [p.key, null] as const)))
      .then((rows) => setSaved(Object.fromEntries(rows)));
  }, []);
  return (
    <>
      <PageHead title="Website content" sub="Edit the text, photos and documents on every page. Properties and journal posts have their own sections." />
      <div className="ce-grid">
        {PAGES.map((p) => (
          <Link key={p.key} href={`/admin/content/${p.key}`} className={`card pad ce-card ${p.key === "site" ? "site" : ""}`}>
            <h2>{p.title}</h2>
            <p>{p.description}</p>
            <span className="m">{p.path ?? "Used on every page"} · {saved[p.key] ? `edited ${ago(saved[p.key]!)}` : "original content"}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
