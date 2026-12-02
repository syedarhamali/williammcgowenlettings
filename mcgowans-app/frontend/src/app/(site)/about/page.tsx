/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { Metadata } from "next";
import { Reviews } from "@/components/Widgets";
import { Newsletter } from "@/components/Forms";

export const metadata: Metadata = { title: "About Us" };

const REVIEWS = [
  { quote: "Real client review goes here — ideally from a long-standing tenant.", cite: "Client name · Tenant" },
  { quote: "Real client review goes here — ideally from a landlord you manage for.", cite: "Client name · Landlord" },
  { quote: "Real client review goes here — e.g. from a council or housing association partner.", cite: "Client name · Partner" },
];

export default function About() {
  return (
    <>
      <div className="phero">
        <img className="bg cover" src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=2000&q=70" alt="" />
        <div className="wrap">
          <div className="crumbs"><Link href="/">Home</Link> / <b>About us</b></div>
          <h1>Real estate specialists</h1>
          <p>A family-run property services company, rooted in North West London.</p>
        </div>
      </div>

      <div className="split">
        <div className="img"><img className="cover" src="https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1400&q=80" alt="" /></div>
        <div className="txt rv">
          <span className="kicker">Our story</span>
          <h2>Three decades in the neighbourhood</h2>
          <p>William McGowan Lettings Ltd is a well-established, family-run property services company based in North West London. Founded 29 years ago by our Director and Owner, William McGowan, the business has built a reputation for professionalism, integrity and exceptional local expertise.</p>
        </div>
      </div>
      <div className="split dark rev">
        <div className="img"><img className="cover" src="https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1400&q=80" alt="" /></div>
        <div className="txt rv">
          <span className="kicker">Local expertise</span>
          <h2>We live where we work</h2>
          <p>Our sales, lettings and property management team all live within the communities we serve, and have been managing properties — both from our own portfolio and on behalf of other landlords — for over 30 years.</p>
          <p>With a combined industry experience of more than 70 years, we offer unrivalled knowledge of North West London, helping clients make informed property decisions with confidence.</p>
        </div>
      </div>

      <section>
        <div className="wrap center">
          <div className="orn kicker rv">Why choose McGowans</div>
          <h2 className="h2 rv" style={{ marginTop: 20, maxWidth: 820, marginLeft: "auto", marginRight: "auto" }}>Finding the right home is about more than just a property</h2>
          <div className="why5" style={{ textAlign: "left" }}>
            <div className="w rv"><span className="n">01</span><h3>Local expertise</h3><p>Extensive knowledge of the North West London rental market — for tenants and landlords alike.</p></div>
            <div className="w rv"><span className="n">02</span><h3>Carefully selected properties</h3><p>Quality homes offering comfort, convenience and excellent value.</p></div>
            <div className="w rv"><span className="n">03</span><h3>Personal service</h3><p>Honest advice, clear communication and support throughout.</p></div>
            <div className="w rv"><span className="n">04</span><h3>Fast &amp; efficient lettings</h3><p>An experienced team ensuring a smooth, stress-free experience.</p></div>
            <div className="w rv"><span className="n">05</span><h3>Trusted by landlords &amp; tenants</h3><p>Lasting relationships built on professionalism and transparency.</p></div>
          </div>
        </div>
      </section>

      <section style={{ background: "var(--linen)" }}>
        <div className="wrap center">
          <div className="orn kicker rv">Our team</div>
          <h2 className="h2 rv" style={{ marginTop: 20 }}>Meet the people behind McGowans</h2>
          <div className="team" style={{ textAlign: "left" }}>
            <div className="member rv"><div className="ph">Photo</div><h3>William McGowan</h3><span>Director &amp; Owner</span></div>
            <div className="member rv"><div className="ph">Photo</div><h3>Team member</h3><span>Lettings</span></div>
            <div className="member rv"><div className="ph">Photo</div><h3>Team member</h3><span>Property management</span></div>
            <div className="member rv"><div className="ph">Photo</div><h3>Team member</h3><span>Maintenance</span></div>
          </div>
        </div>
      </section>

      <section className="dark-sec dark">
        <div className="wrap center">
          <div className="orn kicker rv">Client stories</div>
          <h2 className="h2 rv" style={{ marginTop: 20 }}>What our residents say</h2>
          <Reviews items={REVIEWS} />
          <span className="todo">Placeholder — add real reviews</span>
        </div>
      </section>

      <div className="news">
        <div className="wrap">
          <div><h2>Stay informed on new properties</h2><p>Be the first to hear when new rooms, flats and houses become available.</p></div>
          <Newsletter />
        </div>
      </div>
    </>
  );
}
