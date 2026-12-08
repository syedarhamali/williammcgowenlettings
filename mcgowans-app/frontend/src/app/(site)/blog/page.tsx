import Link from "next/link";
import type { Metadata } from "next";
import { getContent, getPosts } from "@/lib/api";
import { PageHero } from "@/components/PageHero";
import { PostCard } from "@/components/Cards";

export const metadata: Metadata = { title: "Journal", description: "News, guides and updates from McGowans for tenants and landlords in North West London." };

export default async function Blog({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const { tag } = await searchParams;
  const [posts, all, { blog: c }] = await Promise.all([getPosts({ tag }), tag ? getPosts() : null, getContent("blog")]);
  const tags = [...new Set((all ?? posts).flatMap((p) => p.tags))].sort();

  return (
    <>
      <PageHero crumb="Journal" hero={c.hero} />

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
