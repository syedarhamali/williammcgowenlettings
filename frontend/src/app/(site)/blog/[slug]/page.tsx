/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPost } from "@/lib/api";
import { renderMarkdown } from "@/lib/markdown";
import { PostCard } from "@/components/Cards";
import { fmtDate } from "@/lib/site";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = await getPost((await params).slug);
  return p
    ? { title: p.title, description: p.excerpt, openGraph: { title: p.title, description: p.excerpt, images: p.coverImage ? [p.coverImage] : [] } }
    : { title: "Article not found" };
}

export default async function PostPage({ params }: { params: Params }) {
  const p = await getPost((await params).slug);
  if (!p) notFound();

  return (
    <>
      <div className="phero" style={{ paddingBottom: p.coverImage ? 130 : 90 }}>
        <div className="wrap">
          <div className="article">
            <div className="crumbs"><Link href="/">Home</Link> / <Link href="/blog">Blog</Link> / <b>Article</b></div>
            <h1>{p.title}</h1>
            {p.excerpt && <p>{p.excerpt}</p>}
            <div className="meta"><span>{fmtDate(p.publishedAt)}</span><span>By {p.author}</span>{p.tags.map((t) => <span key={t}>{t}</span>)}</div>
          </div>
        </div>
      </div>

      <section style={{ paddingTop: p.coverImage ? 0 : 70 }}>
        <div className="wrap">
          <article className="article">
            {p.coverImage && <div className="cover-img"><img className="cover" src={p.coverImage} alt="" /></div>}
            <div className="prose" dangerouslySetInnerHTML={{ __html: p.html ?? renderMarkdown(p.content) }} />
            <div style={{ marginTop: 60, display: "flex", gap: 14, flexWrap: "wrap" }}>
              <Link href="/blog" className="btn">← All articles</Link>
              <Link href="/rentals" className="btn solid">View rentals</Link>
            </div>
          </article>
        </div>
      </section>

      {p.more.length > 0 && (
        <section style={{ background: "var(--linen)" }}>
          <div className="wrap">
            <div className="count" style={{ marginBottom: 46 }}>
              <div><span className="kicker">Keep reading</span><h2 className="h2" style={{ marginTop: 12 }}>More from the blog</h2></div>
            </div>
            <div className="posts">{p.more.map((m) => <PostCard key={m.id} p={m} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
