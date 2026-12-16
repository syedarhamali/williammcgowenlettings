/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { Post, Property } from "@/lib/types";
import { fmtDate } from "@/lib/site";

export function PropCard({ p }: { p: Property }) {
  const href = `/rentals/${p.slug}`;
  const isLet = p.status === "let";
  return (
    <article className={`suite rv ${isLet ? "is-let" : ""}`}>
      <Link href={href} className="ph">
        {p.images[0] ? <img className="cover" src={p.images[0]} alt={p.title} loading="lazy" /> : null}
        <span className={`badge ${p.status}`}>{isLet ? "Let agreed" : "Available"}</span>
        <span className="area">{p.area}</span>
      </Link>
      <div className="info">
        <h3><Link href={href}>{p.title}</Link></h3>
        <div className="amen">
          <span>{p.typeLabel}</span>
          <span>{p.beds} bed{p.beds === 1 ? "" : "s"}</span>
          {p.billsIncluded && <span>Bills incl.</span>}
        </div>
        <div className="from"><b>{p.priceDisplay}</b> / month</div>
        <Link href={href} className="btn sm">View property</Link>
      </div>
    </article>
  );
}

export function PostCard({ p }: { p: Post }) {
  const href = `/blog/${p.slug}`;
  return (
    <article className="post-card rv">
      <Link href={href} className="ph">
        {p.coverImage ? <img className="cover" src={p.coverImage} alt="" loading="lazy" /> : null}
      </Link>
      <div className="info">
        <div className="meta"><span>{fmtDate(p.publishedAt)}</span>{p.tags[0] && <span>{p.tags[0]}</span>}</div>
        <h3><Link href={href}>{p.title}</Link></h3>
        <p>{p.excerpt}</p>
        <Link href={href} className="more">Read article</Link>
      </div>
    </article>
  );
}
