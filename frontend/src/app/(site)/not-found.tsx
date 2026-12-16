import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <div className="phero" style={{ paddingBottom: 70 }}><div className="wrap"><div className="crumbs"><Link href="/">Home</Link> / <b>Not found</b></div></div></div>
      <section style={{ paddingTop: 60 }}>
        <div className="wrap notfound">
          <h1 className="h2">Page not found</h1>
          <p style={{ color: "var(--soft)", margin: "16px 0 30px" }}>This page or listing may have been removed.</p>
          <Link href="/rentals" className="btn solid">Browse rentals</Link>
        </div>
      </section>
    </>
  );
}
