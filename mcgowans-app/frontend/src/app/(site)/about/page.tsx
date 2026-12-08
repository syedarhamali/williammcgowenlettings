/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { getContent } from "@/lib/api";
import { PageHero } from "@/components/PageHero";
import { Split } from "@/components/Split";
import { Reviews } from "@/components/Widgets";
import { Newsletter } from "@/components/Forms";

export const metadata: Metadata = { title: "About Us" };

export default async function About() {
  const { about: c } = await getContent("about");
  const reviews = c.reviews.items.filter((r) => r.quote.trim());
  return (
    <>
      <PageHero crumb="About us" hero={c.hero} />
      <Split s={c.story} />
      <Split s={c.local} dark />

      {c.why.items.length > 0 && (
        <section>
          <div className="wrap center">
            <div className="orn kicker rv">{c.why.kicker}</div>
            <h2 className="h2 rv" style={{ marginTop: 20, maxWidth: 820, marginLeft: "auto", marginRight: "auto" }}>{c.why.title}</h2>
            <div className="why5" style={{ textAlign: "left" }}>
              {c.why.items.map((w, i) => <div className="w rv" key={i}><span className="n">{String(i + 1).padStart(2, "0")}</span><h3>{w.title}</h3><p>{w.text}</p></div>)}
            </div>
          </div>
        </section>
      )}

      {c.team.members.length > 0 && (
        <section style={{ background: "var(--linen)" }}>
          <div className="wrap center">
            <div className="orn kicker rv">{c.team.kicker}</div>
            <h2 className="h2 rv" style={{ marginTop: 20 }}>{c.team.title}</h2>
            <div className="team" style={{ textAlign: "left" }}>
              {c.team.members.map((m, i) => (
                <div className="member rv" key={i}>
                  {m.photo ? <div className="ph has"><img className="cover" src={m.photo} alt={m.name} /></div> : <div className="ph">Photo</div>}
                  <h3>{m.name}</h3><span>{m.role}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {reviews.length > 0 && (
        <section className="dark-sec dark">
          <div className="wrap center">
            <div className="orn kicker rv">{c.reviews.kicker}</div>
            <h2 className="h2 rv" style={{ marginTop: 20 }}>{c.reviews.title}</h2>
            <Reviews items={reviews} />
          </div>
        </section>
      )}

      <div className="news">
        <div className="wrap">
          <div><h2>{c.newsletter.title}</h2><p>{c.newsletter.text}</p></div>
          <Newsletter />
        </div>
      </div>
    </>
  );
}
