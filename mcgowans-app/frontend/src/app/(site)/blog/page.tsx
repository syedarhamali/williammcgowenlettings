/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { Metadata } from "next";
import { getPosts } from "@/lib/api";
import { PostCard } from "@/components/Cards";

export const metadata: Metadata = { title: "Journal", description: "News, guides and updates from McGowans for tenants and landlords in North West London." };

export default async function Blog({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const { tag } = await searchParams;
  const [posts, all] = await Promise.all([getPosts({ tag }), tag ? getPosts() : null]);
  const tags = [...new Set((all ?? posts).flatMap((p) => p.tags))].sort();

  return (
    <>
      <div className="phero">
        <img className="bg cover" src="https://images.unsplash.com/photo-1513694203232-719a280e022f?w=2000&q=70" alt="" />
        <div className="wrap">
          <div className="crumbs"><Link href="/">Home</Link> / <b>Journal</b></div>
          <h1>The McGowans journal</h1>
          <p>News, guides and local insight for tenants and landlords across North West London.</p>
        </div>
      </div>

      <section style={{ paddingTop: 70 }}>
        <div className="wrap">
          {tags.length > 0 && (
            <div className="tags" style={{ marginBottom: 40 }}>
              <Link href="/blog" className={`tag ${!tag ? "on" : ""}`}>All</Link>
              {tags.map((t) => <Link key={t} href={`/blog?tag=${encodeURIComponent(t)}`} className={`tag ${t === tag ? "on" : ""}`}>{t}</Link>)}
            </div>
          )}
          {posts.length ? (
            <div className="posts">{posts.map((p) => <PostCard key={p.id} p={p} />)}</div>
          ) : (
            <div className="empty show"><h3>No articles yet</h3><p>Check back soon for news and guides.</p></div>
          )}
        </div>
      </section>
    </>
  );
}
