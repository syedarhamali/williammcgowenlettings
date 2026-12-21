import { Fragment } from "react";
import type { Metadata } from "next";
import { getContent } from "@/lib/api";
import { telOf } from "@/lib/content";
import { currentWeek, hourRows, upcomingNotice } from "@/lib/hours";
import { ContactForm } from "@/components/Forms";
import { OpenNow } from "@/components/Widgets";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "Contact" };

const TYPES = ["tenant", "landlord", "council", "resident", "other"];

export default async function Contact({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const [{ type }, { contact: c, site }] = await Promise.all([searchParams, getContent("contact", "site")]);
  const { phone, email, addressFull, mapQuery, facebook } = site.contact;
  const { week, pending } = currentWeek(site.hours, site.upcomingHours);
  const notice = pending ? upcomingNotice(week, pending) : "";
  return (
    <>
      <PageHero crumb="Contact" hero={c.hero} />

      <section>
        <div className="wrap">
          <div className="contact-grid rv">
            <ContactForm defaultType={type && TYPES.includes(type) ? type : undefined} kicker={c.form.kicker} title={c.form.title} success={c.form.success} />
            <div className="cinfo dark">
              <div>
                <span className="lbl">Phone office</span><h3><a href={telOf(phone)}>{phone}</a></h3>
                <div className="hours">
                  {hourRows(week).map(([d, h]) => <Fragment key={d}><span>{d}</span><span>{h}</span></Fragment>)}
                </div>
                {site.hours.holidayNote && <p className="hours-note text-gray-950">{site.hours.holidayNote}</p>}
                {notice && <p className="hours-notice">{notice}</p>}
                <OpenNow week={week} />
              </div>
              <div><span className="lbl">Email</span><h3 style={{ fontSize: "1.25rem", wordBreak: "break-all" }}><a href={`mailto:${email}`}>{email}</a></h3><p>We respond within 24 hours</p></div>
              <div><span className="lbl">Office address</span><p>{addressFull.split("\n").map((l, i) => <span key={i}>{l}<br /></span>)}</p></div>
              {facebook && <div><a href={facebook} target="_blank" rel="noopener" className="btn sm">Facebook ↗</a></div>}
            </div>
          </div>
        </div>
      </section>

      {mapQuery && <iframe className="map" style={{ height: 420, display: "block" }} loading="lazy" title="Map of our office" src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`} />}
    </>
  );
}
