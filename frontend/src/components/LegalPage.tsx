import Link from "next/link";
import { renderMarkdown } from "@/lib/markdown";
import { telOf, type SiteContent } from "@/lib/content";

type Doc = { title: string; updated: string; intro: string; sections: { title: string; body: string }[] };

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";

/** Company details as a Markdown list, for the {{company}} placeholder. */
function companyMarkdown(site: SiteContent) {
  const c = site.company, k = site.contact;
  const addr = k.addressFull.split("\n").map((l) => l.trim()).filter(Boolean).filter((l) => l !== c.name).join(", ");
  return [
    `- **${c.name}**${c.tradingAs ? `, trading as ${c.tradingAs}` : ""}`,
    addr && `- ${addr}`,
    c.companyNumber && `- Registered in England and Wales, company number ${c.companyNumber}`,
    c.icoNumber && `- ICO registration number ${c.icoNumber}`,
    `- Email [${k.email}](mailto:${k.email}) · Phone [${k.phone}](${telOf(k.phone)})`,
  ].filter(Boolean).join("\n");
}

/** Shared layout for the Privacy Policy and Terms & Conditions pages (content edited in the admin). */
export function LegalPage({ doc, crumb, site }: { doc: Doc; crumb: string; site: SiteContent }) {
  const sections = doc.sections.filter((s) => s.title || s.body);
  const ids = sections.map((s, i) => `${slug(s.title)}-${i + 1}`);
  const company = companyMarkdown(site);
  return (
    <>
      <div className="phero" style={{ paddingBottom: 90 }}>
        <div className="wrap">
          <div className="crumbs"><Link href="/">Home</Link> / <b>{crumb}</b></div>
          <h1>{doc.title}</h1>
          {doc.updated && <p>Last updated {doc.updated}</p>}
        </div>
      </div>

      <section style={{ paddingTop: 70 }}>
        <div className="wrap legal">
          <nav className="legal-toc" aria-label="On this page">
            <span className="kicker">On this page</span>
            <ol>{sections.map((s, i) => <li key={i}><a href={`#${ids[i]}`}>{s.title}</a></li>)}</ol>
            <div className="legal-help">
              <span className="lbl">Questions?</span>
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
              <a href={telOf(site.contact.phone)}>{site.contact.phone}</a>
            </div>
          </nav>

          <article className="prose legal-body">
            {doc.intro && <div className="legal-intro"><p>{doc.intro}</p></div>}
            {sections.map((s, i) => (
              <section key={i} id={ids[i]} className="legal-sec">
                <h2><span>{String(i + 1).padStart(2, "0")}</span>{s.title}</h2>
                <div dangerouslySetInnerHTML={{ __html: renderMarkdown(s.body.replaceAll("{{company}}", company)) }} />
              </section>
            ))}
          </article>
        </div>
      </section>
    </>
  );
}
