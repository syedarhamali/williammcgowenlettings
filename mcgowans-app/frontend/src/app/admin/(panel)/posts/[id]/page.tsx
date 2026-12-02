"use client";
import { use, useEffect, useState } from "react";
import { api } from "@/lib/admin";
import type { Post } from "@/lib/types";
import { PostForm } from "@/components/admin/PostForm";

export default function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [p, setP] = useState<Post | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { api<Post>(`/admin/posts/${id}`).then(setP).catch((e) => setErr(e.message)); }, [id]);
  if (err) return <div className="alert err">{err}</div>;
  if (!p) return <p style={{ color: "#6b6b6b" }}>Loading…</p>;
  return <PostForm key={p.id} initial={p} />;
}
