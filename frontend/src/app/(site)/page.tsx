 
import Link from "next/link";
import { getContent, getPosts, getProperties } from "@/lib/api";
import { PostCard, PropCard } from "@/components/Cards";
import { HeroSlider } from "@/components/Widgets";
import { Split } from "@/components/Split";
import { paras, safeHref, telOf } from "@/lib/content";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
const ICONS = [
  <svg key="0" viewBox="0 0 48 48"><path d="M29 12a8 8 0 0 0-10.8 10.8L6 35l7 7 12.2-12.2A8 8 0 0 0 36 19l-5 5-5-1.5L24.5 17z" /></svg>,
  <svg key="1" viewBox="0 0 48 48"><path d="M6 22 24 8l18 14v18a2 2 0 0 1-2 2H30V30H18v12H8a2 2 0 0 1-2-2z" /></svg>,
  <svg key="2" viewBox="0 0 48 48"><circle cx="18" cy="16" r="7" /><path d="M5 40a13 13 0 0 1 26 0M32 9a7 7 0 0 1 0 14M36 28a12 12 0 0 1 7 12" /></svg>,
];

export default async function Home() {
  const [{ home: c, site }, props, posts] = await Promise.all([
    getContent("home", "site"),
    getProperties({ status: "available" }),
    getPosts({ limit: 3 }),
  ]);
  const featured = props.slice(0, 3);
  const slides = c.hero.slides.filter(Boolean);
  const phone = site.contact.phone;


  return (
    <>
      <HeroSlider images={slides.length ? slides : ["/img/london/regent-street.webp"]}>
        <div className="hero-c">
          <span className="kicker">{c.hero.kicker}</span>
          <h1>{c.hero.title} {c.hero.titleAccent && <em>{c.hero.titleAccent}</em>}</h1>
          <p>{c.hero.text}</p>
          {c.hero.buttonLabel && <Link href={safeHref(c.hero.buttonLink, "/rentals")} className="btn light">{c.hero.buttonLabel}</Link>}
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
            <div className="orn kicker">{c.welcome.kicker}</div>
            <h2 className="h2">{c.welcome.titleBefore} {c.welcome.titleHighlight && <span className="hl">{c.welcome.titleHighlight}</span>} {c.welcome.titleAfter}</h2>
            {paras(c.welcome.text).map((p, i) => <p key={i}>{p}</p>)}
            {c.welcome.signature && <div className="sign">{c.welcome.signature}</div>}
          </div>
          {c.welcome.figures.length > 0 && (
            <div className="figures rv">
              {c.welcome.figures.map((f, i) => {
                const n = /^\d+$/.test(f.value.trim()) ? f.value.trim() : null;
                return <div className="fig" key={i}><b {...(n ? { "data-n": n, "data-suf": f.suffix } : {})}>{f.value}{f.suffix}</b><span>{f.label}</span></div>;
              })}
            </div>
          )}
        </div>
      </section>

      <section style={{ background: "var(--linen)" }}>
        <div className="wrap">
          <div className="count rv" style={{ alignItems: "flex-end", marginBottom: 56 }}>
            <div><span className="kicker">{c.featured.kicker}</span><h2 className="h2" style={{ marginTop: 14 }}>{c.featured.title}</h2></div>
            <Link href="/rentals" className="btn">View all properties</Link>
          </div>
          {featured.length ? (
            <div className="grid3">{featured.map((p) => <PropCard key={p.id} p={p} />)}</div>
          ) : (
            <p style={{ color: "var(--soft)" }}>{c.featured.emptyText}</p>
          )}
        </div>
      </section>

      <Split s={c.split1} />
      <Split s={c.split2} dark />

      {c.services.items.length > 0 && (
        <section className="dark-sec dark">
          <div className="wrap center">
            <div className="orn kicker rv">{c.services.kicker}</div>
            <h2 className="h2 rv" style={{ marginTop: 20 }}>{c.services.title}</h2>
            <div className="am-grid">
              {c.services.items.map((s, i) => <div className="am rv" key={i}>{ICONS[i % ICONS.length]}<h3>{s.title}</h3><p>{s.text}</p></div>)}
            </div>
          </div>
        </section>
      )}

      {c.journey.steps.length > 0 && (
        <section>
          <div className="wrap center">
            <div className="orn kicker rv">{c.journey.kicker}</div>
            <h2 className="h2 rv" style={{ marginTop: 20 }}>{c.journey.title}</h2>
            <div className="journey">
              {c.journey.steps.map((s, i) => <div className="j rv" key={i}><div className="n">{ROMAN[i] ?? i + 1}</div><h3>{s.title}</h3><p>{s.text}</p></div>)}
            </div>
          </div>
        </section>
      )}

      {c.group.companies.length > 0 && (
        <section style={{ paddingTop: 0 }}>
          <div className="wrap center">
            <div className="orn kicker rv">{c.group.kicker}</div>
            <h2 className="h2 rv" style={{ marginTop: 20 }}>{c.group.title}</h2>
            <div className="coll">
              {c.group.companies.map((g, i) => <div className="co rv" key={i}><span className="kicker">{g.tag}</span><h3>{g.name}</h3><p>{g.text}</p></div>)}
            </div>
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section style={{ background: "var(--linen)" }}>
          <div className="wrap">
            <div className="count rv" style={{ alignItems: "flex-end", marginBottom: 56 }}>
              <div><span className="kicker">{c.journal.kicker}</span><h2 className="h2" style={{ marginTop: 14 }}>{c.journal.title}</h2></div>
              <Link href="/blog" className="btn">All articles</Link>
            </div>
            <div className="posts">{posts.map((p) => <PostCard key={p.id} p={p} />)}</div>
          </div>
        </section>
      )}

      <div className="cta dark">
        <div className="wrap rv">
          <div className="orn kicker">{c.cta.kicker}</div>
          <h2 className="h2">{c.cta.title}</h2>
          <div className="row">
            <a href={telOf(phone)} className="btn solid">Call {phone}</a>
            {c.cta.buttonLabel && <Link href={safeHref(c.cta.buttonLink, "/contact")} className="btn">{c.cta.buttonLabel}</Link>}
          </div>
        </div>
      </div>
    </>
  );
}
