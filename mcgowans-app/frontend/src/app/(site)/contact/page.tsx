/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { Metadata } from "next";
import { ContactForm } from "@/components/Forms";
import { OpenNow } from "@/components/Widgets";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Contact" };

const TYPES = ["tenant", "landlord", "council", "resident", "other"];

export default async function Contact({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  return (
    <>
      <div className="phero">
        <img className="bg cover" src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=2000&q=70" alt="" />
        <div className="wrap">
          <div className="crumbs"><Link href="/">Home</Link> / <b>Contact</b></div>
          <h1>Get in touch</h1>
          <p>Whether you&apos;re looking for a home or a team to look after yours, we&apos;d love to hear from you.</p>
        </div>
      </div>

      <section>
        <div className="wrap">
          <div className="contact-grid rv">
            <ContactForm defaultType={type && TYPES.includes(type) ? type : undefined} />
            <div className="cinfo dark">
              <div>
                <span className="lbl">Phone office</span><h3><a href={SITE.tel}>{SITE.phone}</a></h3>
                <div className="hours"><span>Mon – Fri</span><span>9:00 AM – 6:00 PM</span><span>Saturday</span><span>10:00 AM – 1:00 PM</span><span>Sunday &amp; bank holidays</span><span>Closed</span></div>
                <OpenNow />
              </div>
              <div><span className="lbl">Email</span><h3 style={{ fontSize: "1.25rem", wordBreak: "break-all" }}><a href={`mailto:${SITE.email}`}>{SITE.email}</a></h3><p>We respond within 24 hours</p></div>
              <div><span className="lbl">Office address</span><p>William McGowan Lettings Ltd<br />300 Neasden Lane<br />Neasden, London NW10 0AD<br />United Kingdom</p></div>
              <div><a href={SITE.facebook} target="_blank" rel="noopener" className="btn sm">Facebook ↗</a></div>
            </div>
          </div>
        </div>
      </section>

      <iframe className="map" style={{ height: 420, display: "block" }} loading="lazy" title="Map of our office" src="https://www.google.com/maps?q=300+Neasden+Lane,+London+NW10+0AD&output=embed" />
    </>
  );
}
