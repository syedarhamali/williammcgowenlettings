import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getContent, getProperties } from "@/lib/api";
import { PageHero } from "@/components/PageHero";
import { PropCard } from "@/components/Cards";
import { RentalFilters } from "@/components/Widgets";

export const metadata: Metadata = { title: "Rental Properties" };

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function Rentals({ searchParams }: { searchParams: SP }) {
  const raw = await searchParams;
  const q = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  const [list, { rentals: c }] = await Promise.all([getProperties({ area: q.area, type: q.type, beds: q.beds, status: q.status, max: q.max, sort: q.sort }), getContent("rentals")]);

  return (
    <>
      <PageHero crumb="Rental properties" hero={c.hero} />

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Suspense><RentalFilters /></Suspense>
          <div className="count">
            <span><b>{list.length}</b> {list.length === 1 ? "property" : "properties"} found</span>
            <span>{q.max ? `Max £${(+q.max).toLocaleString("en-GB")} pcm` : ""}</span>
          </div>
          <div className="grid3">{list.map((p) => <PropCard key={p.id} p={p} />)}</div>
          <div className={`empty ${list.length ? "" : "show"}`}>
            <h3>No properties match your search</h3>
            <p>Try widening your filters, or ask us to let you know when something suitable comes up.</p>
            <Link className="btn" href="/rentals">Clear filters</Link> <Link href="/contact" className="btn solid">Register interest</Link>
          </div>
        </div>
      </section>
    </>
  );
}
