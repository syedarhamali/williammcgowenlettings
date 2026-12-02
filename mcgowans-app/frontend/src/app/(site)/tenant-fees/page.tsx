/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { Metadata } from "next";
import { BEFORE_YOU_MOVE_IN, DOCUMENTS, DURING_YOUR_TENANCY, type Fee } from "@/lib/fees";
import { DepositCalc } from "@/components/DepositCalc";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Tenant Fees",
  description: "Tenant fees, deposits and permitted payments for McGowans lettings — no admin fees, in line with the Tenant Fees Act 2019.",
};

function FeeTable({ fees }: { fees: Fee[] }) {
  return (
    <div className="fees">
      {fees.map((f) => (
        <div className="fee rv" key={f.name}>
          <div className="fee-h"><h3>{f.name}</h3><b>{f.amount}</b></div>
          <p>{f.detail}</p>
        </div>
      ))}
    </div>
  );
}

export default function TenantFees() {
  return (
    <>
      <div className="phero">
        <img className="bg cover" src="https://images.unsplash.com/photo-1484154218962-a197022b5858?w=2000&q=70" alt="" />
        <div className="wrap">
          <div className="crumbs"><Link href="/">Home</Link> / <b>Tenant fees</b></div>
          <h1>Tenant fees</h1>
          <p>Clear, upfront costs with no admin fees — everything you could be asked to pay when renting through McGowans.</p>
        </div>
      </div>

      <section style={{ paddingTop: 90, paddingBottom: 90 }}>
        <div className="wrap">
          <div className="fee-intro rv">
            <div>
              <span className="kicker">Permitted payments</span>
              <h2 className="h2" style={{ margin: "14px 0 20px" }}>No <span className="hl">admin fees</span>. No surprises.</h2>
              <p>Under the Tenant Fees Act 2019, letting agents and landlords in England can only charge tenants for a short list of permitted payments. We don&apos;t charge for viewings, referencing, credit checks, tenancy agreements, inventories or check-out.</p>
              <p className="fine">Applies to assured shorthold tenancies, licences to occupy and student lettings in England. All fees include VAT.</p>
            </div>
            <div className="glance">
              <div><b>£0</b><span>Admin &amp; referencing</span></div>
              <div><b>1 wk</b><span>Holding deposit</span></div>
              <div><b>5 wks</b><span>Tenancy deposit</span></div>
              <div><b>£50</b><span>Tenancy changes</span></div>
            </div>
          </div>
        </div>
      </section>

      <section style={{ background: "var(--linen)", paddingTop: 90, paddingBottom: 90 }}>
        <div className="wrap">
          <div className="fee-grid">
            <div className="fee-side rv">
              <span className="kicker">Step one</span>
              <h2>Before you move in</h2>
              <p>What you pay to secure a home and start your tenancy.</p>
              <div className="calc-box">
                <span className="kicker">Work out your deposits</span>
                <DepositCalc />
              </div>
            </div>
            <FeeTable fees={BEFORE_YOU_MOVE_IN} />
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 90, paddingBottom: 90 }}>
        <div className="wrap">
          <div className="fee-grid">
            <div className="fee-side rv">
              <span className="kicker">Step two</span>
              <h2>During your tenancy</h2>
              <p>Charges that only apply in specific situations, or that you pay directly to suppliers.</p>
            </div>
            <FeeTable fees={DURING_YOUR_TENANCY} />
          </div>
          <div className="fee-note rv">
            <h3>Company lets and other tenancies</h3>
            <p>Different fees can apply to company lets and tenancies outside the Tenant Fees Act. Please <Link href="/contact">ask us</Link> for the fee schedule before you apply.</p>
          </div>
        </div>
      </section>

      <section className="dark-sec dark" style={{ paddingTop: 100, paddingBottom: 100 }}>
        <div className="wrap">
          <div className="center">
            <div className="orn kicker rv">Terms, certificates &amp; procedures</div>
            <h2 className="h2 rv" style={{ marginTop: 20 }}>You&apos;re protected</h2>
          </div>
          <div className="docs">
            {DOCUMENTS.map((d) => (
              <div className="doc rv" key={d.title}>
                <h3>{d.title}</h3>
                <p>{d.text}</p>
                {d.href ? (
                  <a className="btn sm" href={d.href} target="_blank" rel="noopener">Download PDF ↓</a>
                ) : (
                  <a className="btn sm" href={`mailto:${SITE.email}?subject=${encodeURIComponent("Request: " + d.title)}`}>Request a copy</a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="cta">
        <div className="wrap rv">
          <div className="orn kicker" style={{ color: "var(--yellow)" }}>Questions about costs?</div>
          <h2 className="h2">We&apos;re happy to talk you through it</h2>
          <div className="row"><a href={SITE.tel} className="btn solid">Call {SITE.phone}</a><Link href="/rentals" className="btn light">View rentals</Link></div>
        </div>
      </div>
    </>
  );
}
