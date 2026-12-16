"use client";
import { use } from "react";
import Link from "next/link";
import { pageDef } from "@/lib/content";
import { ContentEditor } from "@/components/admin/ContentEditor";

export default function EditContent({ params }: { params: Promise<{ key: string }> }) {
  const { key } = use(params);
  const page = pageDef(key);
  if (!page) return <div className="empty-st"><h3>Page not found</h3><Link href="/admin/content" className="b">All pages</Link></div>;
  return <ContentEditor key={key} page={page} />;
}
