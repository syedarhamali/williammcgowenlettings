/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { getPosts, getProperties } from "@/lib/api";
import { PostCard, PropCard } from "@/components/Cards";
import { HeroSlider } from "@/components/Widgets";
import { SITE } from "@/lib/site";

const HERO = [
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=2200&q=80",
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=2200&q=80",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=2200&q=80",
];

export default async function Home() {
  const [props, posts] = await Promise.all([getProperties({ status: "available" }), getPosts({ limit: 3 })]);
  const featured = props.slice(0, 3);

  return (
    <>
      <HeroSlider images={HERO}>
        <div className="hero-c">
          <span className="kicker">Property services across North West London</span>
          <h1>Helping you find a home <em>with purpose</em></h1>
          <p>Rooms, flats and houses in NW10, NW2 and the surrounding areas — from a family-run agency with over 30 years of local experience.</p>
          <Link href="/rentals" className="btn light">View rentals</Link>
        </div>
      </HeroSlider>

      <div className="booking">
        <div className="wrap">
          <form className="book" action="/rentals" method="get">
            <label><small>Area</small><select name="area"><option value="">All NW London</option><option value="NW10">NW10 · Neasden</option><option value="NW2">NW2 · Cricklewood</option></select></label>
            <label><small>Property type</small><select name="type"><option value="">Any</option><option value="room">Room</option><option value="flat">Flat / apartment</option><option value="house">House</option></select></label>
            <label><small>Bedrooms</small><select name="beds"><option value="">Any</option><option value="1">1+</option><option value="2">2+</option><option value="3">3+</option></select></label>
            <label><small>Max price</small><select name="max"><option value="">No limit</option><option value="1100">£1,100 pcm</option><option value="1500">£1,500 pcm</option><option value="2000">£2,000 pcm</option></select></label>
            <button className="btn solid" type="submit">Search rentals</button>
          </form>
        </div>
      </div>

      <section>
        <div className="wrap">
          <div className="welcome rv">
            <div className="orn kicker">Family-run since the 1990s</div>
            <h2 className="h2">A letting agency that treats <span className="hl">every resident</span> like a guest</h2>
            <p>We are a family-run letting agency serving North West London for over 30 years. We manage our own portfolio as well as properties for other landlords — rooms, flats and houses in NW10, NW2 and surrounding areas — with an in-house maintenance team and a 24-hour contact number.</p>
            <div className="sign">— The McGowan family</div>
          </div>
          <div className="figures rv">
            <div className="fig"><b data-n="30" data-suf="+">30+</b><span>Years in NW London</span></div>
            <div className="fig"><b data-n="70" data-suf="+">70+</b><span>Years combined experience</span></div>
            <div className="fig"><b>24/7</b><span>Contact number</span></div>
            <div className="fig"><b data-n="5">5</b><span>Group companies</span></div>
          </div>
        </div>
      </section>

      <section style={{ background: "var(--linen)" }}>
        <div className="wrap">
          <div className="count rv" style={{ alignItems: "flex-end", marginBottom: 56 }}>
            <div><span className="kicker">Exclusive property selection</span><h2 className="h2" style={{ marginTop: 14 }}>Available now</h2></div>
            <Link href="/rentals" className="btn">View all properties</Link>
          </div>
          {featured.length ? (
            <div className="grid3">{featured.map((p) => <PropCard key={p.id} p={p} />)}</div>
          ) : (
            <p style={{ color: "var(--soft)" }}>New homes are added regularly — call us on {SITE.phone} to hear about upcoming availability.</p>
          )}
        </div>
      </section>

      <div className="split">
        <div className="img"><img className="cover" src="https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1400&q=80" alt="" /></div>
        <div className="txt rv">
          <span className="kicker">Why choose McGowans</span>
          <h2>Every home, carefully selected</h2>
          <p>Quality rental homes that offer comfort, convenience and excellent value — each chosen to meet the standards our residents expect.</p>
          <ul><li>Local expertise across NW10 &amp; NW2</li><li>Carefully selected properties</li><li>Personal, honest service</li><li>Fast &amp; efficient lettings</li><li>Trusted by landlords &amp; tenants</li></ul>
          <Link href="/about" className="btn">More about us</Link>
        </div>
      </div>
      <div className="split dark rev">
        <div className="img"><img className="cover" src="https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1400&q=80" alt="" /></div>
        <div className="txt rv">
          <span className="kicker">For landlords</span>
          <h2>Your property, in caring hands</h2>
          <p>We support landlords in achieving the best returns from their investments, with an in-house maintenance team behind every tenancy and close links to councils and housing associations.</p>
          <Link href="/contact?type=landlord" className="btn">Talk to us about letting</Link>
        </div>
      </div>

      <section className="dark-sec dark">
        <div className="wrap center">
          <div className="orn kicker rv">What we offer</div>
          <h2 className="h2 rv" style={{ marginTop: 20 }}>Everything taken care of</h2>
          <div className="am-grid">
            <div className="am rv"><svg viewBox="0 0 48 48"><path d="M29 12a8 8 0 0 0-10.8 10.8L6 35l7 7 12.2-12.2A8 8 0 0 0 36 19l-5 5-5-1.5L24.5 17z" /></svg><h3>In-house maintenance</h3><p>Our own team and a 24-hour number, so repairs are handled quickly.</p></div>
            <div className="am rv"><svg viewBox="0 0 48 48"><path d="M6 22 24 8l18 14v18a2 2 0 0 1-2 2H30V30H18v12H8a2 2 0 0 1-2-2z" /></svg><h3>Residential</h3><p>From studios and rooms to family homes across North West London.</p></div>
            <div className="am rv"><svg viewBox="0 0 48 48"><circle cx="18" cy="16" r="7" /><path d="M5 40a13 13 0 0 1 26 0M32 9a7 7 0 0 1 0 14M36 28a12 12 0 0 1 7 12" /></svg><h3>Local housing</h3><p>Working with local councils and housing associations.</p></div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap center">
          <div className="orn kicker rv">How we work</div>
          <h2 className="h2 rv" style={{ marginTop: 20 }}>From first enquiry to move-in</h2>
          <div className="journey">
            <div className="j rv"><div className="n">I</div><h3>Enquire</h3><p>Call, email or send a form — we respond within 24 hours.</p></div>
            <div className="j rv"><div className="n">II</div><h3>View</h3><p>Arrange a viewing at a time that suits you.</p></div>
            <div className="j rv"><div className="n">III</div><h3>Reserve</h3><p>Straightforward referencing and clear paperwork.</p></div>
            <div className="j rv"><div className="n">IV</div><h3>Move in</h3><p>Keys in hand, with our 24-hour number for support.</p></div>
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap center">
          <div className="orn kicker rv">Our portfolio</div>
          <h2 className="h2 rv" style={{ marginTop: 20 }}>The McGowans group</h2>
          <div className="coll">
            <div className="co rv"><span className="kicker">~40 properties</span><h3>JWM HMO Holdings LLP</h3><p>Multiple-occupancy homes let to social housing and private rental applicants.</p></div>
            <div className="co rv"><span className="kicker">~10 dwellings</span><h3>WMJH Ltd</h3><p>Leasehold and freehold tenanted dwellings, with ongoing acquisition plans.</p></div>
            <div className="co rv"><span className="kicker">Managed</span><h3>O&apos;Dea Properties</h3><p>A cluster of dwellings owned by Jillian McGowan and managed by our lettings team.</p></div>
            <div className="co rv"><span className="kicker">Mixed use</span><h3>William McGowan Property Investments LLP</h3><p>Combined residential and commercial premises, from retail to hospitality units.</p></div>
          </div>
        </div>
      </section>

      {posts.length > 0 && (
        <section style={{ background: "var(--linen)" }}>
          <div className="wrap">
            <div className="count rv" style={{ alignItems: "flex-end", marginBottom: 56 }}>
              <div><span className="kicker">The McGowans journal</span><h2 className="h2" style={{ marginTop: 14 }}>News &amp; guides</h2></div>
              <Link href="/blog" className="btn">All articles</Link>
            </div>
            <div className="posts">{posts.map((p) => <PostCard key={p.id} p={p} />)}</div>
          </div>
        </section>
      )}

      <div className="cta dark">
        <div className="wrap rv">
          <div className="orn kicker">Get in touch</div>
          <h2 className="h2">Looking for a home, or a team to manage yours?</h2>
          <div className="row"><a href={SITE.tel} className="btn solid">Call {SITE.phone}</a><Link href="/contact" className="btn">Send an enquiry</Link></div>
        </div>
      </div>
    </>
  );
}
