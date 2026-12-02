import Link from "next/link";
import { LEGAL, SITE } from "@/lib/site";

export type Section = { id: string; title: string; body: React.ReactNode };

/** Shared layout for the Privacy Policy and Terms & Conditions pages. */
export function LegalPage({ title, crumb, intro, sections }: { title: string; crumb: string; intro: React.ReactNode; sections: Section[] }) {
  return (
    <>
      <div className="phero" style={{ paddingBottom: 90 }}>
        <div className="wrap">
          <div className="crumbs"><Link href="/">Home</Link> / <b>{crumb}</b></div>
          <h1>{title}</h1>
          <p>Last updated {LEGAL.updated}</p>
        </div>
      </div>

      <section style={{ paddingTop: 70 }}>
        <div className="wrap legal">
          <nav className="legal-toc" aria-label="On this page">
            <span className="kicker">On this page</span>
            <ol>{sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}</ol>
            <div className="legal-help">
              <span className="lbl">Questions?</span>
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              <a href={SITE.tel}>{SITE.phone}</a>
            </div>
          </nav>

          <article className="prose legal-body">
            <div className="legal-intro">{intro}</div>
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="legal-sec">
                <h2><span>{String(i + 1).padStart(2, "0")}</span>{s.title}</h2>
                {s.body}
              </section>
            ))}
          </article>
        </div>
      </section>
    </>
  );
}

/** Company identification block used by both pages. */
export function CompanyDetails() {
  return (
    <ul>
      <li><strong>{LEGAL.company}</strong>{LEGAL.tradingAs && <>, trading as {LEGAL.tradingAs}</>}</li>
      <li>{LEGAL.address}</li>
      {LEGAL.companyNumber && <li>Registered in England and Wales, company number {LEGAL.companyNumber}</li>}
      {LEGAL.icoNumber && <li>ICO registration number {LEGAL.icoNumber}</li>}
      <li>Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> · Phone <a href={SITE.tel}>{SITE.phone}</a></li>
    </ul>
  );
}
