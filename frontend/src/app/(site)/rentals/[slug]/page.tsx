import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getContent, getProperty } from "@/lib/api";
import { PropCard } from "@/components/Cards";
import { Gallery } from "@/components/Widgets";
import { PropertyEnquiry } from "@/components/Forms";
import { telOf } from "@/lib/content";
import { gbp, holdingDeposit, tenancyDeposit } from "@/lib/fees";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = await getProperty((await params).slug);
  return p ? { title: p.title, description: p.paragraphs[0] } : { title: "Property not found" };
}

export default async function PropertyPage({ params }: { params: Params }) {
  const [p, { site }] = await Promise.all([getProperty((await params).slug), getContent("site")]);
  if (!p) notFound();
  const isLet = p.status === "let";

  return (
    <>
      <div className="phero" style={{ paddingBottom: 70 }}>
        <div className="wrap">
          <div className="crumbs"><Link href="/">Home</Link> / <Link href="/rentals">Rental properties</Link> / <b>{p.title}</b></div>
        </div>
      </div>

      <section style={{ paddingTop: 60 }}>
        <div className="wrap">
          <div className="detail">
            <div>
              <Gallery images={p.images} title={p.title} />

              <div className="d-head">
                <div><span className={`status ${p.status}`}>{isLet ? "Let agreed" : "Available!"}</span><h1>{p.fullAddress}</h1></div>
                <div className="d-price"><b>{p.priceDisplay}</b><span>per month{p.billsIncluded ? ", bills included" : ""}</span></div>
              </div>

              {!isLet && p.price > 0 && (
                <div className="costs">
                  <span>Holding deposit <b>{gbp(holdingDeposit(p.price))}</b></span>
                  <span>Tenancy deposit <b>{gbp(tenancyDeposit(p.price))}</b></span>
                  <span>Admin fees <b>£0</b></span>
                  <Link href="/tenant-fees">Tenant fees</Link>
                </div>
              )}

              <div className="keys">
                <div className="key"><span className="lbl">Property type</span><b>{p.typeLabel}</b></div>
                <div className="key"><span className="lbl">Bedrooms</span><b>{p.beds}</b></div>
                <div className="key"><span className="lbl">Bathrooms</span><b>{p.baths ?? "—"}</b></div>
                <div className="key"><span className="lbl">Parking</span><b>{p.parking ?? "—"}</b></div>
              </div>

              <div className="d-block">
                <span className="kicker">Rental property</span>
                <h2 style={{ marginTop: 12 }}>About this home</h2>
                {p.paragraphs.map((t, i) => <p key={i}>{t}</p>)}
              </div>
              {p.features.length > 0 && (
                <div className="d-block"><h2>Key features</h2><ul className="feats">{p.features.map((t) => <li key={t}>{t}</li>)}</ul></div>
              )}
              {p.mapQuery && (
                <div className="d-block"><h2>Location</h2><p>{p.mapQuery}</p>
                  <iframe className="map" loading="lazy" title={`Map of ${p.title}`} src={`https://www.google.com/maps?q=${encodeURIComponent(p.mapQuery)}&output=embed`} />
                </div>
              )}
            </div>

            <aside className="aside">
              <span className="kicker">{isLet ? "Register interest" : "Schedule a viewing"}</span>
              <h3>{isLet ? "Looking for something similar?" : "Arrange a private viewing"}</h3>
              <p className="s">Contact our team to receive detailed information or arrange a viewing at your convenience.</p>
              <a href={telOf(site.contact.phone)} className="btn solid block">Call {site.contact.phone}</a>
              <div className="or">or send an enquiry</div>
              <PropertyEnquiry slug={p.slug} title={p.title} fullAddress={p.fullAddress} isLet={isLet} />
            </aside>
          </div>
        </div>
      </section>

      {p.similar.length > 0 && (
        <section style={{ background: "var(--linen)" }}>
          <div className="wrap">
            <div className="count" style={{ marginBottom: 46 }}>
              <div><span className="kicker">You may also like</span><h2 className="h2" style={{ marginTop: 12 }}>Similar properties</h2></div>
              <Link href="/rentals" className="btn">All rentals</Link>
            </div>
            <div className="grid3">{p.similar.map((s) => <PropCard key={s.id} p={s} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
