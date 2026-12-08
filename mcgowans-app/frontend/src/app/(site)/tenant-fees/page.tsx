import Link from "next/link";
import type { Metadata } from "next";
import { getContent } from "@/lib/api";
import { paras, telOf } from "@/lib/content";
import { DepositCalc } from "@/components/DepositCalc";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Tenant Fees",
  description: "Tenant fees, deposits and permitted payments for McGowans lettings — no admin fees, in line with the Tenant Fees Act 2019.",
};

type Fee = { name: string; amount: string; detail: string };

function FeeTable({ fees }: { fees: Fee[] }) {
  return (
    <div className="fees">
      {fees.filter((f) => f.name).map((f, i) => (
        <div className="fee rv" key={i}>
          <div className="fee-h"><h3>{f.name}</h3>{f.amount && <b>{f.amount}</b>}</div>
          {paras(f.detail).map((p, k) => <p key={k}>{p}</p>)}
        </div>
      ))}
    </div>
  );
}

export default async function TenantFees() {
  const { "tenant-fees": c, site } = await getContent("tenant-fees", "site");
  const { phone, email } = site.contact;
  const docs = c.docs.items.filter((d) => d.title);
  return (
    <>
      <PageHero crumb="Tenant fees" hero={c.hero} />

      <section style={{ paddingTop: 90, paddingBottom: 90 }}>
        <div className="wrap">
          <div className="fee-intro rv">
            <div>
              <span className="kicker">{c.intro.kicker}</span>
              <h2 className="h2" style={{ margin: "14px 0 20px" }}>
                {c.intro.titleBefore} {c.intro.titleHighlight && <span className="hl">{c.intro.titleHighlight}</span>}{c.intro.titleAfter}
              </h2>
              {paras(c.intro.text).map((p, i) => <p key={i}>{p}</p>)}
              {c.intro.fine && <p className="fine">{c.intro.fine}</p>}
            </div>
            {c.intro.glance.length > 0 && (
              <div className="glance">
                {c.intro.glance.map((g, i) => <div key={i}><b>{g.value}</b><span>{g.label}</span></div>)}
              </div>
            )}
          </div>
        </div>
      </section>

      <section style={{ background: "var(--linen)", paddingTop: 90, paddingBottom: 90 }}>
        <div className="wrap">
          <div className="fee-grid">
            <div className="fee-side rv">
              <span className="kicker">{c.before.kicker}</span>
              <h2>{c.before.title}</h2>
              {paras(c.before.text).map((p, i) => <p key={i}>{p}</p>)}
              <div className="calc-box">
                <span className="kicker">Work out your deposits</span>
                <DepositCalc />
              </div>
            </div>
            <FeeTable fees={c.before.fees} />
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 90, paddingBottom: 90 }}>
        <div className="wrap">
          <div className="fee-grid">
            <div className="fee-side rv">
              <span className="kicker">{c.during.kicker}</span>
              <h2>{c.during.title}</h2>
              {paras(c.during.text).map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <FeeTable fees={c.during.fees} />
          </div>
          {c.during.noteTitle && (
            <div className="fee-note rv">
              <h3>{c.during.noteTitle}</h3>
              {paras(c.during.noteText).map((p, i) => <p key={i}>{p}</p>)}
              <p style={{ marginTop: 8 }}><Link href="/contact">Contact us</Link></p>
            </div>
          )}
        </div>
      </section>

      {docs.length > 0 && (
        <section className="dark-sec dark" style={{ paddingTop: 100, paddingBottom: 100 }}>
          <div className="wrap">
            <div className="center">
              <div className="orn kicker rv">{c.docs.kicker}</div>
              <h2 className="h2 rv" style={{ marginTop: 20 }}>{c.docs.title}</h2>
            </div>
            <div className="docs">
              {docs.map((d, i) => (
                <div className="doc rv" key={i}>
                  <h3>{d.title}</h3>
                  <p>{d.text}</p>
                  {d.file ? (
                    <a className="btn sm" href={d.file} target="_blank" rel="noopener">Download PDF ↓</a>
                  ) : (
                    <a className="btn sm" href={`mailto:${email}?subject=${encodeURIComponent("Request: " + d.title)}`}>Request a copy</a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="cta">
        <div className="wrap rv">
          <div className="orn kicker" style={{ color: "var(--yellow)" }}>{c.cta.kicker}</div>
          <h2 className="h2">{c.cta.title}</h2>
          <div className="row"><a href={telOf(phone)} className="btn solid">Call {phone}</a><Link href="/rentals" className="btn light">View rentals</Link></div>
        </div>
      </div>
    </>
  );
}
