"use client";
import { use, useEffect, useState } from "react";
import { api } from "@/lib/admin";
import type { Property } from "@/lib/types";
import { PropertyForm } from "@/components/admin/PropertyForm";

export default function EditProperty({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [p, setP] = useState<Property | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { api<Property>(`/admin/properties/${id}`).then(setP).catch((e) => setErr(e.message)); }, [id]);
  if (err) return <div className="alert err">{err}</div>;
  if (!p) return <p style={{ color: "#6b6b6b" }}>Loading…</p>;
  return <PropertyForm key={p.id} initial={p} />;
}
